package models

import "errors"

var (
	ErrDuplicateUser      = errors.New("user already exists")
	ErrUserNotFound       = errors.New("user not found")
	ErrPasswordsNotMatch  = errors.New("passwords do not match")
	ErrInvalidCredentials = errors.New("invalid credentials")
	ErrDuplicateWorkspace = errors.New("workspace already exists")
	ErrWorkspaceNotFound  = errors.New("workspace not found")
	ErrDuplicateFriend    = errors.New("friend already exists")
)
