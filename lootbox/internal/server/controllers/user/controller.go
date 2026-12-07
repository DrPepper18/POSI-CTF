package user

import (
	"encoding/json"
	"fmt"
	"lootbox/internal/dto"
	"lootbox/internal/middlewares"
	"lootbox/internal/usecases"
	"net/http"
	"os"
	"text/template"

	"github.com/sirupsen/logrus"
)

type Controller struct {
	log *logrus.Logger
	userUseCase *usecases.UserUseCase
}

func NewController(log *logrus.Logger, userUseCase *usecases.UserUseCase) *Controller {
	return &Controller{
		log: log,
		userUseCase: userUseCase,
	}
}

func (c *Controller) Register(w http.ResponseWriter, r *http.Request) {
	register, err := template.ParseFiles("/templates/register.html")
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if err := register.Execute(w, ""); err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}

func (c *Controller) RegisterUser(w http.ResponseWriter, r *http.Request) {
	username := r.FormValue("username")
	password := r.FormValue("password")
	repeatedPassword := r.FormValue("repeatedPassword")
	err := c.userUseCase.Register(&dto.RegisterRequest{
		Username:         username,
		Password:         password,
		RepeatedPassword: repeatedPassword,
	})
	if err != nil {
		c.log.Errorln(err)
		message := err.Error()
		register, err := template.ParseFiles("/templates/register.html")
		if err != nil {
			c.log.Errorln(err)
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		if err := register.Execute(w, message); err != nil {
			c.log.Errorln(err)
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
		return
	}
	login, err := template.ParseFiles("/templates/login.html")
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if err := login.Execute(w, ""); err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}

func (c *Controller) Login(w http.ResponseWriter, r *http.Request) {
	login, err := template.ParseFiles("/templates/login.html")
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	if err := login.Execute(w, ""); err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}

func (c *Controller) LoginUser(w http.ResponseWriter, r *http.Request) {
	username := r.FormValue("username")
	password := r.FormValue("password")
	res, err := c.userUseCase.Login(&dto.LoginRequest{
		Username: username,
		Password: password,
	})
	if err != nil {
		c.log.Errorln(err)
		message := err.Error()
		login, err := template.ParseFiles("/templates/login.html")
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		if err := login.Execute(w, message); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
		return
	}
	cookie := fmt.Sprintf("token=%s; path=/", res.Token)
	w.Header().Add("Set-Cookie", cookie)
	http.Redirect(w, r, "/profile", http.StatusSeeOther)
}

func (c *Controller) Profile(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	userID := middlewares.UserIDFromContext(ctx)

	res, err := c.userUseCase.GetProfile(userID)
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	profileHtml, err := os.ReadFile("/templates/profile.html")
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return 
	}
	profileStr := fmt.Sprintf(string(profileHtml), res.ID, res.Username, res.FriendshipCode)
	profile, err := template.New("profile").Funcs(template.FuncMap{
		"GetProfile": func(id int64) (*dto.GetProfileResponse, error) {
			return c.userUseCase.GetProfile(id)
		},
	}).Parse(profileStr)
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	if err := profile.Execute(w, res); err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
	}
}

func (c *Controller) AddFriend(w http.ResponseWriter, r *http.Request) {
	userID := middlewares.UserIDFromContext(r.Context())
    friendshipCode := r.FormValue("friendshipCode")
    err := c.userUseCase.AddFriend(userID, friendshipCode)
    if err!= nil {
		c.log.Errorln(err)
        http.Error(w, err.Error(), http.StatusInternalServerError)
        return
    }
    c.Profile(w, r)
}

func (c *Controller) GetUsers(w http.ResponseWriter, r *http.Request) {
	res, err := c.userUseCase.GetAll()
	if err != nil {
		c.log.Errorln(err)
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(res)
}