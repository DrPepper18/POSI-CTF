package repositories

import "database/sql"

type Repository struct {
	User                *UserRepository
	WorkspaceRepository *WorkspaceRepository
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{
		User:                NewUserRepository(db),
		WorkspaceRepository: NewWorkspaceRepository(db),
	}
}
