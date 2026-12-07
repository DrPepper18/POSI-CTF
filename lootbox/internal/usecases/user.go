package usecases

import (
	"fmt"
	"lootbox/internal/config"
	"lootbox/internal/dto"
	"lootbox/internal/models"
	"lootbox/internal/repositories"
	"lootbox/internal/utils"
	"lootbox/pkg/auth"
	"os"
	"time"

	"github.com/golang-jwt/jwt"
)

type UserUseCase struct {
	cfg      *config.Config
	userRepo *repositories.UserRepository
}

func NewUserUseCase(cfg *config.Config, userRepo *repositories.UserRepository) *UserUseCase {
	return &UserUseCase{
		cfg:      cfg,
		userRepo: userRepo,
	}
}

func (u *UserUseCase) Register(req *dto.RegisterRequest) error {
	if req.Password != req.RepeatedPassword {
		return models.ErrPasswordsNotMatch
	}
	now := time.Now().Unix()
	hashPassword := utils.HashString(
		req.Password,
		u.cfg.Secret,
	)
	friendshipCode := utils.HashString(
		fmt.Sprintf("%s:%d", req.Username, now),
		u.cfg.Secret,
	)

	if err := u.userRepo.CreateOne(&models.User{
		Username:       req.Username,
		FriendshipCode: friendshipCode,
		Password:       hashPassword,
	}); err != nil {
		return err
	}

	return os.Mkdir("/data/" + req.Username, os.ModePerm)
}

func (u *UserUseCase) Login(req *dto.LoginRequest) (*dto.AuthResponse, error) {
	user, err := u.userRepo.GetOneByUsername(req.Username)
	if err == models.ErrUserNotFound {
		return nil, models.ErrInvalidCredentials
	}

	if user.Password != utils.HashString(req.Password, u.cfg.Secret) {
		return nil, models.ErrInvalidCredentials
	}

	return u.generateToken(user)
}

func (u *UserUseCase) GetProfile(userID int64) (*dto.GetProfileResponse, error) {
	user, err := u.userRepo.GetOneByID(userID)
	if err != nil {
		return nil, err
	}

	friends, err := u.userRepo.GetAllFriends(userID)
	if err != nil {
		return nil, err
	}
	friendUsernames := make([]string, 0, len(friends))
	for _, friend := range friends {
		friendUsernames = append(friendUsernames, friend.Username)
	}

	return &dto.GetProfileResponse{
		ID:             user.ID,
		Username:       user.Username,
		FriendshipCode: user.FriendshipCode,
		Friends:        friendUsernames,
	}, nil
}

func (u *UserUseCase) AddFriend(userID int64, friendshipCode string) error {
	return u.userRepo.CreateOneFriend(userID, friendshipCode)
}

func (u *UserUseCase) generateToken(user *models.User) (*dto.AuthResponse, error) {
	userID := user.ID
	claims := &jwt.StandardClaims{
		Id: fmt.Sprint(userID),
	}

	token, err := auth.GenerateAccessToken(claims, u.cfg.Secret)
	if err != nil {
		return nil, err
	}

	return &dto.AuthResponse{
		Token: token,
	}, nil
}

func (u *UserUseCase) GetAll() (dto.GetAllUsersResponse, error) {
	users, err := u.userRepo.GetAll()
    if err!= nil {
        return nil, err
    }

    userResponses := make([]dto.UserResponse, 0, len(users))
    for _, user := range users {
        userResponses = append(userResponses, dto.UserResponse{
            ID:    user.ID,
            Username: user.Username,
			CreatedAt: user.CreatedAt,
        })
    }

    return userResponses, nil
}