package dto

import (
	"os"
	"time"
)

type RegisterRequest struct {
	Username         string
	Password         string
	RepeatedPassword string
}

type LoginRequest struct {
	Username string
	Password string
}

type AuthResponse struct {
	Token string
}

type GetProfileResponse struct {
	ID             int64
	Username       string
	FriendshipCode string
	Friends        []string
	LastWorkspaceName string
}

func (r GetProfileResponse) ListWorkspace(workspace string) []string {
	entries, err := os.ReadDir(workspace)
	if err != nil {
        return nil
    }
	files := make([]string, 0, len(entries))
	for _, entry := range entries {
        if entry.IsDir() {
            files = append(files, entry.Name())
        }
    }
	return files
}

type UserResponse struct {
	ID int64
	Username string
	CreatedAt time.Time
}

type GetAllUsersResponse = []UserResponse