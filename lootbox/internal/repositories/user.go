package repositories

import (
	"database/sql"
	"lootbox/internal/models"
	"strings"

	sq "github.com/Masterminds/squirrel"
)

type UserRepository struct {
	conn *sql.DB
}

func NewUserRepository(conn *sql.DB) *UserRepository {
	return &UserRepository{conn: conn}
}

func (r *UserRepository) CreateOne(user *models.User) error {
	_, err := sq.Insert("users").
		Columns("username", "friendship_code", "password").
		Values(user.Username, user.FriendshipCode, user.Password).
		PlaceholderFormat(sq.Dollar).
		RunWith(r.conn).
		Exec()
	if err != nil {
		if strings.Contains(err.Error(), "duplicate") {
			return models.ErrDuplicateUser
		}
	}
	return err
}

func (r *UserRepository) GetOneByUsername(username string) (*models.User, error) {
	row := sq.Select("id", "username", "friendship_code", "password").
		From("users").
		Where(sq.Eq{"username": username}).
		PlaceholderFormat(sq.Dollar).
		RunWith(r.conn).
		QueryRow()
	var user models.User
	if err := row.Scan(&user.ID, &user.Username, &user.FriendshipCode, &user.Password); err != nil {
		if err == sql.ErrNoRows {
			return nil, models.ErrUserNotFound
		}
		return nil, err
	}
	return &user, nil
}

func (r *UserRepository) GetOneByID(id int64) (*models.User, error) {
	row := sq.Select("id", "username", "friendship_code", "password").
		From("users").
		Where(sq.Eq{"id": id}).
		PlaceholderFormat(sq.Dollar).
		RunWith(r.conn).
		QueryRow()
	var user models.User
	if err := row.Scan(&user.ID, &user.Username, &user.FriendshipCode, &user.Password); err != nil {
		if err == sql.ErrNoRows {
			return nil, models.ErrUserNotFound
		}
		return nil, err
	}
	return &user, nil
}

func (r *UserRepository) CreateOneFriend(userID int64, friendshipCode string) error {
	tx, err := r.conn.Begin()
	if err != nil {
		return err
	}

	row := sq.Select("id").
		From("users").
		Where(sq.Eq{"friendship_code": friendshipCode}).
		PlaceholderFormat(sq.Dollar).
		RunWith(tx).
		QueryRow()
	var friendID int64
	if err := row.Scan(&friendID); err != nil {
		tx.Rollback()
		if err == sql.ErrNoRows {
			return models.ErrUserNotFound
		}
		return err
	}

	_, err = sq.Insert("friends").
		Columns("user_a_id", "user_b_id").
		Values(userID, friendID).
		PlaceholderFormat(sq.Dollar).
		RunWith(tx).
		Exec()
	if err != nil {
		tx.Rollback()
		if strings.Contains(err.Error(), "duplicate") {
			return models.ErrDuplicateFriend
		}
		return err
	}
	return tx.Commit()
}

func (r *UserRepository) GetAllFriends(userID int64) ([]*models.User, error) {
	tx, err := r.conn.Begin()
	if err != nil {
		return nil, err
	}

	rows, err := sq.Select("user_a_id", "user_b_id").
		From("friends").
		Where(sq.Or{
			sq.Eq{"user_a_id": userID},
			sq.Eq{"user_b_id": userID},
		}).
		PlaceholderFormat(sq.Dollar).
		RunWith(tx).
		Query()
	if err != nil {
		tx.Rollback()
		return nil, err
	}
	friendIDs := make([]int64, 0)
	for rows.Next() {
		var userAID int64
		var userBID int64
		if err := rows.Scan(&userAID, &userBID); err != nil {
			tx.Rollback()
			return nil, err
		}
		if userID == userAID {
			friendIDs = append(friendIDs, userBID)
		} else {
			friendIDs = append(friendIDs, userAID)
		}
	}
	friends := make([]*models.User, 0, len(friendIDs))
	for _, friendID := range friendIDs {
		friendRow := sq.Select("id", "username").
			From("users").
			Where(sq.Eq{"id": friendID}).
			PlaceholderFormat(sq.Dollar).
			RunWith(tx).
			QueryRow()
		var friend models.User
		if err := friendRow.Scan(&friend.ID, &friend.Username); err != nil {
			tx.Rollback()
			return nil, err
		}
		friends = append(friends, &friend)
	}
	return friends, tx.Commit()
}

func (r *UserRepository) GetAll() ([]models.User, error) {
	rows, err := sq.Select("id", "username", "created_at").
        From("users").
		OrderBy("created_at DESC").
        PlaceholderFormat(sq.Dollar).
        RunWith(r.conn).
        Query()
    if err!= nil {
        return nil, err
    }
    users := make([]models.User, 0)
    for rows.Next() {
        var user models.User
        if err := rows.Scan(&user.ID, &user.Username, &user.CreatedAt); err != nil {
            return nil, err
        }
        users = append(users, user)
    }
    return users, nil
}