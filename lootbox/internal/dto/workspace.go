package dto

type WorkspaceResponse struct {
	ID   int64
	Name string
}

type GetAllWorkspacesResponse = []WorkspaceResponse

type CreateWorkspaceRequest struct {
	Name string
}

type GetWorkspaceResponse struct {
	ID    int64
	Name  string
	Files []string
}

