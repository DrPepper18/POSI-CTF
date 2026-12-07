package repositories

import (
	"database/sql"
	"lootbox/internal/models"
	"strings"

	sq "github.com/Masterminds/squirrel"
)

type WorkspaceRepository struct {
	conn *sql.DB
}

func NewWorkspaceRepository(conn *sql.DB) *WorkspaceRepository {
	return &WorkspaceRepository{conn: conn}
}

func (r *WorkspaceRepository) CreateOne(userID int64, name string) (int64, error) {
	row := sq.Insert("workspaces").
		Columns("user_id", "name").
		Values(userID, name).
		Suffix("returning id").
		PlaceholderFormat(sq.Dollar).
		RunWith(r.conn).
		QueryRow()
	var workspaceID int64
	if err := row.Scan(&workspaceID); err != nil {
		if strings.Contains(err.Error(), "duplicate") {
			return 0, models.ErrDuplicateWorkspace
		}
		return 0, err
	}
	return workspaceID, nil
}

func (r *WorkspaceRepository) GetAll(userID int64) ([]*models.Workspace, error) {
	rows, err := sq.Select("id", "name").
		From("workspaces").
		Where(sq.Eq{"user_id": userID}).
		PlaceholderFormat(sq.Dollar).
		RunWith(r.conn).
		Query()
	if err != nil {
		return nil, err
	}
	workspaces := make([]*models.Workspace, 0)
	for rows.Next() {
		var workspace models.Workspace
		if err := rows.Scan(&workspace.ID, &workspace.Name); err != nil {
			return nil, err
		}
		workspaces = append(workspaces, &workspace)
	}
	return workspaces, nil
}

func (r *WorkspaceRepository) GetOneByID(workspaceID int64) (*models.Workspace, error) {
	row := sq.Select("id", "user_id", "name").
		From("workspaces").
		Where(sq.Eq{"id": workspaceID}).
		PlaceholderFormat(sq.Dollar).
		RunWith(r.conn).
		QueryRow()
	var workspace models.Workspace
	if err := row.Scan(&workspace.ID, &workspace.UserID, &workspace.Name); err != nil {
		if err == sql.ErrNoRows {
			return nil, models.ErrWorkspaceNotFound
		}
		return nil, err
	}
	return &workspace, nil
}

func (r *WorkspaceRepository) DeleteOne(userID, workspaceID int64) error {
	_, err := sq.Delete("workspaces").
		Where(sq.And{
			sq.Eq{"id": workspaceID},
			sq.Eq{"user_id": userID},
		}).
		PlaceholderFormat(sq.Dollar).
		RunWith(r.conn).
		Exec()
	if err != nil {
		if err == sql.ErrNoRows {
			return models.ErrWorkspaceNotFound
		}
	}
	return err
}
