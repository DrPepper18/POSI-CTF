package auth

import (
	"fmt"
	"net/http"
)

type AccessClaims struct {
	UserID int64 `json:"userID"`
}

type ContextKey string

const UserContextKey ContextKey = "authorized_user"

func GetToken(request *http.Request) (string, error) {
	token, err := request.Cookie("token")
	if err != nil {
		return "", fmt.Errorf("no token provided")
	}

	return token.Value, nil
}
