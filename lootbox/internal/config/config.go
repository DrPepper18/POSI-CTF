package config

import (
	"lootbox/pkg/db"
	"os"
)

type Config struct {
	Secret string
	db.Config
}

func NewConfig() (*Config, error) {
	secret, err := os.ReadFile("/secret")
	if err != nil {
		return nil, err
	}
	return &Config{
		Secret: string(secret),
		Config: db.Config{
			Host:         "lootbox-db",
			Port:         5432,
			User:         "postgres",
			Password:     "pass",
			DriverName:   "postgres",
			DatabaseName: "lootbox_db",
		},
	}, nil
}
