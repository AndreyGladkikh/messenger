package main

import (
	"context"
	"errors"
	"os"
	"log"
	"messenger/messenger/internal/platform/bootstrap/consumer"
	"messenger/messenger/internal/platform/config"
)

func main() {
	if err := run(); err != nil {
		log.Fatalln(err)
	}
}

func run() error {
	ctx := context.Background()

	cfg := config.Load()

	args := os.Args
	if len(args) < 2 {
		return errors.New("consumer name is required as the first argument")
	}

	cnsmrName := args[1]

	container, cleanup, err := consumer.Initialize(cfg)
	if err != nil {
		return err
	}
	defer cleanup()

	if runner, ok := container.Consumers[cnsmrName]; ok {
		if err := runner.Run(ctx); err != nil {
			return err
		}
	}

	return nil
}
