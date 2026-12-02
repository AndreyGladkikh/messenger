package main

import (
	"context"
	"fmt"
	"log"
	"os/signal"
	"syscall"

	_ "github.com/jackc/pgx/v5"
	_ "github.com/jackc/pgx/v5/stdlib"

	"messenger/messenger/internal/platform/bootstrap/api"
	"messenger/messenger/internal/platform/config"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	if err := run(ctx); err != nil {
		log.Fatalln(err)
	}
}

func run(ctx context.Context) error {
	api, cleanup, err := api.Initialize(config.MustLoad())
	if err != nil {
		return fmt.Errorf("init api: %w", err)
	}
	defer cleanup()

	if err := api.HttpServer.Run(ctx); err != nil {
		return fmt.Errorf("http serve: %w", err)
	}

	return nil
}
