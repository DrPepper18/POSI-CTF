package main

import (
	"lootbox/internal/config"
	"lootbox/internal/middlewares"
	"lootbox/internal/repositories"
	"lootbox/internal/server"
	"lootbox/internal/server/controllers"
	"lootbox/internal/server/controllers/user"
	"lootbox/internal/server/controllers/workspace"
	"lootbox/internal/usecases"
	"lootbox/internal/utils"
	"lootbox/pkg/db"
	"lootbox/pkg/logger"
	"os"
	"time"
)

func main() {
	log := logger.Init()

	secretKey := utils.RandomString(64)
	f, err := os.Create("/secret")
	if err != nil {
		log.Fatalln(err)
	}
	_, err = f.Write([]byte(secretKey))
	if err != nil {
		log.Fatalln(err)
	}
	f.Close()

	cfg, err := config.NewConfig()
	if err != nil {
		log.Fatalln(err)
	}

	dbConn, err := db.GetConnect(&cfg.Config)
	if err != nil {
		log.Warnln("unable to connect to database, retrying in 5s...")
		time.Sleep(5 * time.Second)
		dbConn, err = db.GetConnect(&cfg.Config)
		if err != nil {
			log.Fatalln(err)
		}
	}

	repository := repositories.NewRepository(dbConn)
	usecase := usecases.NewUseCase(
		usecases.NewUserUseCase(cfg, repository.User),
		usecases.NewWorkspaceUseCase(repository.User, repository.WorkspaceRepository),
	)
	controller := controllers.NewController(
		log,
		user.NewController(log, usecase.User),
		workspace.NewController(log, usecase.Workspace),
	)
	middleware := middlewares.NewMiddleware(log, cfg)
	router := controllers.NewRouter(controller, middleware)

	srv := server.NewServer(log, ":8000")
	router.InitRoutes(srv.Router())

	os.Mkdir("/users", os.ModePerm)

	srv.Start()
	if err := srv.WaitForDone(); err != nil {
		log.Fatalln(err)
	}
}
