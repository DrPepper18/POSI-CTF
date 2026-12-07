package models

type Workspace struct {
	ID    int64
	UserID int64
	Name  string
	Files []string
}
