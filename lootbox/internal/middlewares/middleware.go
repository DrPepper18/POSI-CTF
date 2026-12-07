package middlewares

import (
	"context"
	"lootbox/internal/config"
	"lootbox/pkg/auth"
	"net/http"
	"strconv"

	"github.com/sirupsen/logrus"
)

type Middleware struct {
	log *logrus.Logger
	cfg *config.Config
}

func NewMiddleware(log *logrus.Logger, cfg *config.Config) *Middleware {
	return &Middleware{
		log: log,
		cfg: cfg,
	}
}

func (m *Middleware) Next() func(next http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			token, err := auth.GetToken(r)
			if err != nil {
				m.log.Errorln(err)
				http.Redirect(w, r, "/auth/login", http.StatusSeeOther)
				return
			}
			claims, err := auth.ParseAccessToken(token, m.cfg.Secret)
			if err != nil {
				m.log.Errorln(err)
				http.Redirect(w, r, "/auth/login", http.StatusSeeOther)
				return
			}
			r = r.WithContext(auth.SetClaims(r.Context(), claims))
			next.ServeHTTP(w, r)
		})
	}
}

func UserIDFromContext(ctx context.Context) int64 {
	claims := auth.GetClaims(ctx)
	if claims == nil {
		return 0
	}
	userID, _ := strconv.ParseInt(claims.Id, 10, 64)
	return userID
}
