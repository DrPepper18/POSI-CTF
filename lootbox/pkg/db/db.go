package db

import (
	"database/sql"

	_ "github.com/lib/pq"
)

func GetConnect(cfg *Config) (*sql.DB, error) {
	db, err := sql.Open(cfg.DriverName, cfg.DSN())
	if err != nil {
		return nil, err
	}
	err = db.Ping()
	if err != nil {
		return nil, err
	}
	return db, nil
}
