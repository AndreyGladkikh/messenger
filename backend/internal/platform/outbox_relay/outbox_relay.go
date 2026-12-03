package outbox_relay

import (
	"context"
	"database/sql"
	"errors"
	"fmt"

	"messenger/messenger/internal/directory/domain/model/user_profile"
	cnvEvnt "messenger/messenger/internal/messaging/app/event"
	"messenger/messenger/internal/platform/config"
	"messenger/messenger/internal/platform/event"
	"messenger/messenger/internal/platform/logger"
	"messenger/messenger/internal/platform/rabbitmq/producers"
	"messenger/messenger/internal/platform/sqlc"
	"messenger/messenger/internal/platform/transactions"
	"time"
)

var ErrNoProducer = errors.New("no producer for outbox event")

type OutboxRelay struct {
	cfg          config.Config
	Logger       *logger.Logger
	EventService *event.EventService
	TXManager    *transactions.Manager
	Producers    *producers.Producers
}

func New(
	cfg config.Config,
	Logger *logger.Logger,
	EventService *event.EventService,
	TXManager *transactions.Manager,
	Producers *producers.Producers,
) *OutboxRelay {
	return &OutboxRelay{
		cfg:          cfg,
		Logger:       Logger,
		EventService: EventService,
		TXManager:    TXManager,
		Producers:    Producers,
	}
}

func (r *OutboxRelay) Run(ctx context.Context) error {
	errCh := make(chan error, 1)
	stopWork := make(chan struct{}, 1)
	go func() {
		errCh <- r.run(ctx, stopWork)
	}()
	r.Logger.InfoContext(ctx, "outbox relay started")

	select {
	case err := <-errCh:
		return err
	case <-ctx.Done():
		<-time.After(30 * time.Second)
		stopWork <- struct{}{}
		return ctx.Err()
	}
}

func (r *OutboxRelay) run(ctx context.Context, stopWork <-chan struct{}) error {
	workCtx, cancel := context.WithCancel(context.Background())
	defer cancel()

	go func() {
		<-stopWork
		cancel()
	}()

	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		default:
			var err error

			outboxEvent, err := r.EventService.GetNextUnprocessedEvent(workCtx)
			if err != nil && !errors.Is(err, sql.ErrNoRows) {
				return fmt.Errorf("retrieve event to process: %w", err)
			}
			if errors.Is(err, sql.ErrNoRows) {
				time.Sleep(1 * time.Second)
				continue
			}

			producer := r.Producer(outboxEvent)
			if producer != nil {
				envlp := event.Envelope{
					ID:         outboxEvent.ID,
					Type:       outboxEvent.Type,
					OccurredAt: outboxEvent.OccurredAt,
					Event:      outboxEvent.Payload,
				}

				err = producer.Produce(workCtx, envlp.Type, envlp)
			} else {
				err = ErrNoProducer
			}

			var (
				status      event.Status
				nextRetryAt *time.Time
			)

			if err != nil {
				if errors.Is(err, ErrNoProducer) || outboxEvent.Attempts+1 >= int32(r.cfg.OutboxMaxRetries) {
					status, nextRetryAt = event.StatusDead, nil
				} else {
					retr := r.calcNextRetry()
					status, nextRetryAt = event.StatusRetry, &retr
				}
			} else {
				status = event.StatusSucceeded
			}

			r.EventService.UpdateEvent(workCtx, outboxEvent, status, err, nextRetryAt)
		}
	}
}

func (r *OutboxRelay) calcNextRetry() time.Time {
	return time.Now().Add(5 * time.Second)
}

type Producer interface {
	Produce(ctx context.Context, typ string, payload any) error
}

func (o *OutboxRelay) Producer(outbox sqlc.Outbox) Producer {
	switch outbox.Type {
	case cnvEvnt.DirectConversationStartedEventName:
		switch outbox.Kind {
		case sqlc.OutboxKindIntegration:
			return o.Producers.ConversationIntegrationEventsProducer
		}
	case user_profile.CreatedEventName, 
	user_profile.UpdatedEventName:
		switch outbox.Kind {
		case sqlc.OutboxKindIntegration:
			return o.Producers.DirectoryIntegrationEventsProducer
		}
	}

	return nil
}
