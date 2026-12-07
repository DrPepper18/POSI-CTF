package workspace

import (
	"fmt"
	"lootbox/internal/middlewares"
	"lootbox/internal/usecases"
	"net/http"
	"strconv"
	"text/template"
	"time"

	"github.com/sirupsen/logrus"
)

type Controller struct {
	log *logrus.Logger
	WorkspaceUseCase *usecases.WorkspaceUseCase
}

func NewController(log *logrus.Logger, workspaceUseCase *usecases.WorkspaceUseCase) *Controller {
	return &Controller{
		log: log,
		WorkspaceUseCase: workspaceUseCase,
	}
}

func (c *Controller) CreateWorkspacePage(w http.ResponseWriter, r *http.Request) {
	createWorkspace, err := template.ParseFiles("/templates/createWorkspace.html")
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if err := createWorkspace.Execute(w, ""); err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
}

func (c *Controller) CreateWorkspace(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userID := middlewares.UserIDFromContext(ctx)

	name := r.FormValue("name")
	workspaceID, err := c.WorkspaceUseCase.CreateWorkspace(userID, name)
	if err != nil {
		c.log.Errorln(err)
		message := err.Error()
		createWorkspace, err := template.ParseFiles("/templates/createWorkspace.html")
		if err != nil {
			c.log.Errorln(err)
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		if err := createWorkspace.Execute(w, message); err != nil {
			c.log.Errorln(err)
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		return
	}
	http.Redirect(w, r, fmt.Sprintf("/workspaces/%d", workspaceID), http.StatusSeeOther)
}

func (c *Controller) GetWorkspace(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userID := middlewares.UserIDFromContext(ctx)
	workspaceID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	workspace, err := c.WorkspaceUseCase.GetWorkspace(userID, workspaceID)
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	workspacePage, err := template.ParseFiles("/templates/workspace.html")
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if err := workspacePage.Execute(w, workspace); err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
}

func (c *Controller) UploadFile(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userID := middlewares.UserIDFromContext(ctx)
	workspaceID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	_, header, err := r.FormFile("file")
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	err = c.WorkspaceUseCase.UploadFile(userID, workspaceID, header)
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	c.GetWorkspace(w, r)
}

func (c *Controller) DownloadFile(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userID := middlewares.UserIDFromContext(ctx)
	workspaceID, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusBadRequest)
        return
	}
	fileName := r.PathValue("fileName")
	file, err := c.WorkspaceUseCase.DownloadFile(userID, workspaceID, fileName)
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
        return
	}
	w.Header().Set("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, fileName))
	http.ServeContent(w, r, fileName, time.Now(), file)
}

