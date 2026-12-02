package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"messenger/messenger/internal/platform/bootstrap/consumer"
	"messenger/messenger/internal/platform/config"
	"os"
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
	args := os.Args
	if len(args) < 2 {
		return errors.New("consumer name is required as the first argument")
	}

	cnsmrName := args[1]

	container, cleanup, err := consumer.Initialize(config.MustLoad())
	if err != nil {
		return fmt.Errorf("init consumer %q: %w", cnsmrName, err)
	}
	defer cleanup()

	runner, ok := container.Consumers[cnsmrName]
	if !ok {
		return fmt.Errorf("unknown consumer %q", cnsmrName)
	}

	if err := runner.Run(ctx); err != nil {
		return err
	}

	return nil
}
