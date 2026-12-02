package http

import (
	"context"
	"errors"
	"fmt"
	"messenger/messenger/internal/platform/config"
	"messenger/messenger/internal/platform/logger"
	"net/http"
	"time"
)

type Server struct {
	httpServer *http.Server
	logger     *logger.Logger
}

func NewServer(
	cfg config.Config,
	logger *logger.Logger,
	router http.Handler,
) (*Server, error) {
	return &Server{
		logger: logger,
		httpServer: &http.Server{
			Addr:    fmt.Sprintf(":%d", cfg.HTTPPort),
			Handler: router,
		},
	}, nil
}

func (s *Server) Run(ctx context.Context) error {
	errCh := make(chan error, 1)

	go func() {
		errCh <- s.httpServer.ListenAndServe()
	}()
	s.logger.Info("http server started")

	select {
	case err := <-errCh:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return fmt.Errorf("serve http: %w", err)
	case <-ctx.Done():
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()

		err := s.httpServer.Shutdown(shutdownCtx)
		if err != nil {
			closeErr := s.httpServer.Close()
			<-errCh
			return fmt.Errorf("http shutdown and close: %w", errors.Join(err, closeErr))
		}

		err = <-errCh
		if err != nil && !errors.Is(err, http.ErrServerClosed) {
			return err
		}

		return nil
	}
}
