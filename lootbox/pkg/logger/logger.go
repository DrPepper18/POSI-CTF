package logger

import (
	formatter "github.com/antonfisher/nested-logrus-formatter"
	"github.com/sirupsen/logrus"
	"os"
)

func Init() *logrus.Logger {
	return &logrus.Logger{
		Out:   os.Stderr,
		Level: logrus.DebugLevel,
		Formatter: &formatter.Formatter{
			TimestampFormat: "[15:04:05]",
			HideKeys:        true,
			NoColors:        false,
		},
	}
}
