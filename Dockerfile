# Stage 1: Build the Go binary
FROM golang:1.24-alpine AS builder
WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY *.go ./
RUN CGO_ENABLED=0 GOOS=linux go build -o job-tracker .

# Stage 2: Minimal production image (~15 MB)
FROM alpine:latest
WORKDIR /app

RUN apk --no-cache add ca-certificates

COPY --from=builder /app/job-tracker .
COPY public ./public

EXPOSE 8080
CMD ["./job-tracker"]
