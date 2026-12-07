package server

import (
	"context"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/sirupsen/logrus"
)

type Server struct {
	log    *logrus.Logger
	srv    *http.Server
	done   chan error
	router chi.Router
}

func NewServer(log *logrus.Logger, listenOn string) *Server {
	r := chi.NewRouter()
	return &Server{
		log:    log,
		srv:    &http.Server{Addr: listenOn, Handler: r},
		done:   make(chan error),
		router: r,
	}
}

func (a *Server) Router() chi.Router {
	return a.router
}

func (a *Server) Start() error {
	go func() {
		defer close(a.done)
		if err := a.srv.ListenAndServe(); err != nil {
			a.done <- err
		}
	}()
	return nil
}

func (a *Server) Stop() {
	a.srv.Shutdown(context.Background())
}

func (a *Server) WaitForDone() error {
	a.log.Infoln("Server has been started")
	return <-a.done
}
