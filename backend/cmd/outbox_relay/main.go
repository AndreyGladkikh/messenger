package main

import (
	"context"
	"log"
	"messenger/messenger/internal/platform/bootstrap/outbox_relay"
	"messenger/messenger/internal/platform/config"
	"os/signal"
	"syscall"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	if err := run(ctx); err != nil {
		log.Fatalln(err)
	}
}

func run(ctx context.Context) error {
	container, cleanup, err := outbox_relay.Initialize(config.MustLoad())
	if err != nil {
		log.Fatal("init outbox relay", "err", err)
	}
	defer cleanup()

	if err := container.OutboxRelay.Run(ctx); err != nil {
		return err
	}

	return nil
}
