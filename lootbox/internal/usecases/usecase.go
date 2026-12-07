package usecases

type UseCase struct {
	User      *UserUseCase
	Workspace *WorkspaceUseCase
}

func NewUseCase(user *UserUseCase, workspace *WorkspaceUseCase) *UseCase {
	return &UseCase{
		User:      user,
		Workspace: workspace,
	}
}
