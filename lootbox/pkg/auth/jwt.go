package auth

import (
	"context"
	"fmt"

	"github.com/golang-jwt/jwt"
)

func GenerateAccessToken(claims *jwt.StandardClaims, secret string) (string, error) {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	jwtToken, err := token.SignedString([]byte(secret))
	if err != nil {
		return "", fmt.Errorf("can't create jwt token: %w", err)
	}

	return jwtToken, nil
}

func ParseAccessToken(jwtToken, secret string) (*jwt.StandardClaims, error) {
	ac := jwt.StandardClaims{}
	token, err := jwt.ParseWithClaims(jwtToken, &ac, func(token *jwt.Token) (interface{}, error) {
		return []byte(secret), nil
	})
	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(*jwt.StandardClaims); ok && token.Valid {
		return claims, nil
	}
	return nil, fmt.Errorf("token not valid")
}

func GetClaims(ctx context.Context) *jwt.StandardClaims {
	if claims, ok := ctx.Value(UserContextKey).(*jwt.StandardClaims); ok {
		return claims
	}
	return nil
}

func SetClaims(ctx context.Context, claims *jwt.StandardClaims) context.Context {
	return context.WithValue(ctx, UserContextKey, claims)
}
