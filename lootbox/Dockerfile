FROM golang:1.22-alpine

WORKDIR /

COPY go.mod go.sum ./

RUN go mod download && go mod verify

COPY . .
RUN echo $(mkdir data) > /dev/null

RUN GOOS=linux GOARCH=amd64 go build -o main ./cmd/main.go

ENTRYPOINT [ "./main" ]