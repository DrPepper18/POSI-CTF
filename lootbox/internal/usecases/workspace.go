package usecases

import (
	"fmt"
	"io"
	"lootbox/internal/dto"
	"lootbox/internal/models"
	"lootbox/internal/repositories"
	"mime/multipart"
	"os"
	"path/filepath"
)

type WorkspaceUseCase struct {
	userRepo      *repositories.UserRepository
	workspaceRepo *repositories.WorkspaceRepository
}

func NewWorkspaceUseCase(
	userRepo *repositories.UserRepository,
	workspaceRepo *repositories.WorkspaceRepository,
) *WorkspaceUseCase {
	return &WorkspaceUseCase{
		userRepo:      userRepo,
		workspaceRepo: workspaceRepo,
	}
}

func (u *WorkspaceUseCase) CreateWorkspace(userID int64, name string) (int64, error) {
	user, err := u.userRepo.GetOneByID(userID)
	if err != nil {
		return 0, err
	}

	workspaceID, err := u.workspaceRepo.CreateOne(userID, name)
	if err != nil {
		return 0, err
	}

	if err := os.Mkdir(fmt.Sprintf("/data/%s/%s", user.Username, name), os.ModePerm); err != nil {
		return 0, err
	}
	return workspaceID, nil
}

func (u *WorkspaceUseCase) GetAllWorkspaces(userID int64) (dto.GetAllWorkspacesResponse, error) {
	workspaces, err := u.workspaceRepo.GetAll(userID)
	if err != nil {
		return nil, err
	}
	workspaceResponses := make([]dto.WorkspaceResponse, 0, len(workspaces))
	for _, workspace := range workspaces {
		workspaceResponses = append(workspaceResponses, dto.WorkspaceResponse{
			ID:   workspace.ID,
			Name: workspace.Name,
		})
	}
	return workspaceResponses, nil
}

func (u *WorkspaceUseCase) GetWorkspace(userID, workspaceID int64) (*dto.GetWorkspaceResponse, error) {
	user, err := u.userRepo.GetOneByID(userID)
	if err != nil {
		return nil, err
	}
	friends, err := u.userRepo.GetAllFriends(userID)
	if err != nil {
		return nil, err
	}

	workspace, err := u.workspaceRepo.GetOneByID(workspaceID)
	if err != nil {
		return nil, err
	}
	targetUsername := user.Username
	for _, friend := range friends {
		if workspace.UserID == friend.ID {
			targetUsername = friend.Username
            break
		}
	}
	if targetUsername == user.Username && workspace.UserID != user.ID {
		fmt.Println("Here")
		return nil, models.ErrWorkspaceNotFound
	}

	files, err := os.ReadDir(fmt.Sprintf("/data/%s/%s", targetUsername, workspace.Name))
	if err != nil {
		return nil, err
	}

	filenames := make([]string, 0, len(files))
	for _, file := range files {
		filenames = append(filenames, file.Name())
	}

	return &dto.GetWorkspaceResponse{
		ID:    workspace.ID,
		Name:  workspace.Name,
		Files: filenames,
	}, nil
}

func (u *WorkspaceUseCase) UploadFile(userID, workspaceID int64, fileHeader *multipart.FileHeader) error {
	filename := fileHeader.Filename
	file, err := fileHeader.Open()
	if err != nil {
		return err
	}
	defer file.Close()

	user, err := u.userRepo.GetOneByID(userID)
	if err != nil {
		return err
	}
	workspace, err := u.workspaceRepo.GetOneByID(workspaceID)
	if err != nil {
		return err
	}
	filePath := filepath.Join("/data", user.Username, workspace.Name, filename)
	newFile, err := os.Create(filePath)
	if err != nil {
		return err
	}
	defer newFile.Close()

	_, err = io.Copy(newFile, file)
	return err
}

func (u *WorkspaceUseCase) DownloadFile(userID, workspaceID int64, filename string) (*os.File, error) {
	user, err := u.userRepo.GetOneByID(userID)
	if err != nil {
		return nil, err
	}
	
	workspace, err := u.workspaceRepo.GetOneByID(workspaceID)
	if err != nil {
		return nil, err
	}

	return os.Open(filepath.Join("/data", user.Username, workspace.Name, filename))
}

func (u *WorkspaceUseCase) DeleteWorkspace(userID, workspaceID int64) error {
	workspace, err := u.workspaceRepo.GetOneByID(workspaceID)
	if err != nil {
		return err
	}

	if err := u.workspaceRepo.DeleteOne(userID, workspaceID); err != nil {
		return err
	}

	return os.RemoveAll(workspace.Name)
}
