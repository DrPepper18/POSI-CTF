package utils

import (
	"crypto/sha256"
	"fmt"
	"math/rand"
)

func HashString(s, secret string) string {
	sha256 := sha256.New()
	sha256.Write([]byte(s))
	sha256.Write([]byte(secret))
	return fmt.Sprintf("%x", sha256.Sum(nil))
}

func RandomString(length int) string {
	dict := "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	res := ""
	for i := 0; i < length; i++ {
		res += string(dict[rand.Intn(len(dict))])
	}
	return res
}
