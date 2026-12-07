package controllers

import (
	"lootbox/internal/middlewares"
	"lootbox/internal/server/controllers/user"
	"lootbox/internal/server/controllers/workspace"
	"net/http"
	"text/template"

	"github.com/sirupsen/logrus"
)

type Controller struct {
	log *logrus.Logger
	User      *user.Controller
	Workspace *workspace.Controller
}

func NewController(
	log *logrus.Logger,
	userController *user.Controller,
	workspaceController *workspace.Controller,
) *Controller {
	return &Controller{
		User:      userController,
		Workspace: workspaceController,
	}
}

func (c *Controller) Index(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userID := middlewares.UserIDFromContext(ctx)

	res, err := c.Workspace.WorkspaceUseCase.GetAllWorkspaces(userID)
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	index, err := template.ParseFiles("/templates/index.html")
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if err := index.Execute(w, res); err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
}
