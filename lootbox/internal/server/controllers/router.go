package controllers

import (
	"lootbox/internal/middlewares"
	"net/http"

	"github.com/go-chi/chi/v5"
)

type Router struct {
	controller *Controller
	middleware *middlewares.Middleware
}

func NewRouter(
	controller *Controller,
	middleware *middlewares.Middleware,
) *Router {
	return &Router{
		controller: controller,
		middleware: middleware,
	}
}

func (rt *Router) InitRoutes(r chi.Router) {
	fileServer := http.FileServer(http.Dir("/static"))
	r.Handle("/static/*", http.StripPrefix("/static", fileServer))

	r.Group(func(r chi.Router) {
		r.Use(rt.middleware.Next())
		r.Get("/", rt.controller.Index)
		r.Route("/users", func(r chi.Router) {
			r.Get("/", rt.controller.User.GetUsers)
			r.Post("/", rt.controller.User.AddFriend)
		})
		r.Route("/profile", func(r chi.Router) {
			r.Get("/", rt.controller.User.Profile)
		})
		r.Route("/workspaces", func(r chi.Router) {
			r.Get("/create", rt.controller.Workspace.CreateWorkspacePage)
			r.Post("/", rt.controller.Workspace.CreateWorkspace)
			r.Post("/{id}/upload", rt.controller.Workspace.UploadFile)
			r.Get("/{id}/files/{fileName}", rt.controller.Workspace.DownloadFile)
			r.Get("/{id}", rt.controller.Workspace.GetWorkspace)
		})
	})
	r.Group(func(r chi.Router) {
		r.Route("/auth", func(r chi.Router) {
			r.Get("/register", rt.controller.User.Register)
			r.Post("/register", rt.controller.User.RegisterUser)
			r.Get("/login", rt.controller.User.Login)
			r.Post("/login", rt.controller.User.LoginUser)
		})
	})
}
