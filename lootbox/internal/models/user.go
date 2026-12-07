package models

import "time"

type User struct {
	ID             int64
	Username       string
	FriendshipCode string
	Password       string
	CreatedAt time.Time
}
