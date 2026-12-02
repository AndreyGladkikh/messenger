package rabbitmq

import (
	"context"
	"encoding/json/v2"
	"fmt"
	"messenger/messenger/internal/platform/logger"
	"messenger/messenger/internal/platform/rabbitmq/exchanges"
	"time"

	amqp "github.com/rabbitmq/amqp091-go"
)

type ConsumerRunner interface {
	Run(ctx context.Context) error
}

var _ ConsumerRunner = (*Consumer)(nil)

type Consumer struct {
	logger  *logger.Logger
	cfg     ConsumerConfig
	name    string
	rmqChan *amqp.Channel
	queue   amqp.Queue
	handler Handler
}

func NewConsumer(
	logger *logger.Logger,
	rmqConn *amqp.Connection,
	handler Handler,
	qName string,
	cfg ConsumerConfig,
) (*Consumer, func(), error) {
	ch, err := rmqConn.Channel()
	if err != nil {
		return nil, nil, fmt.Errorf("rabbitmq consumer: failed to open a channel: %w", err)
	}
	cleanup := func() {
		ch.Close()
	}

	q, err := ch.QueueDeclare(
		qName,
		true,
		false,
		false,
		false,
		amqp.Table{
			amqp.QueueTypeArg: amqp.QueueTypeQuorum,
		},
	)
	if err != nil {
		return nil, cleanup, fmt.Errorf("rabbitmq consumer: failed to declare a queue %q: %w", qName, err)
	}

	for _, x := range cfg.Exchanges {
		err := exchanges.Declare(x.Name, ch)
		if err != nil {
			return nil, cleanup, err
		}

		if len(x.BindingKeys) == 0 {
			x.BindingKeys = append(x.BindingKeys, "*")
		}

		for _, bk := range x.BindingKeys {
			err = ch.QueueBind(
				q.Name,
				bk,
				x.Name,
				false,
				nil,
			)
			if err != nil {
				return nil, cleanup, fmt.Errorf("failed to bind a queue %q: %w", qName, err)
			}
		}
	}

	return &Consumer{
		logger:  logger,
		rmqChan: ch,
		queue:   q,
		handler: handler,
	}, cleanup, nil
}

func (c *Consumer) Run(ctx context.Context) error {
	msgs, err := c.rmqChan.ConsumeWithContext(
		ctx,
		c.queue.Name,
		"",
		false,
		false,
		false,
		false,
		nil,
	)
	if err != nil {
		return fmt.Errorf("register rabbitmq consumer %q: %w", c.name, err)
	}

	errCh := make(chan error, 1)
	stopWork := make(chan struct{}, 1)

	go func() {
		errCh <- c.run(ctx, msgs, stopWork)
	}()
	c.logger.InfoContext(ctx, fmt.Sprintf("consumer %q started", c.name))

	select {
	case err := <-errCh:
		return err
	case <-ctx.Done():
		<-time.After(30 * time.Second)
		stopWork <- struct{}{}
	}

	return nil
}

func (c *Consumer) run(ctx context.Context, msgs <-chan amqp.Delivery, stopWork <-chan struct{}) error {
	workCtx, cancelWork := context.WithCancel(context.Background())
	defer cancelWork()

	go func() {
		<-stopWork
		cancelWork()
	}()

	for {
		select {
		case <-ctx.Done():
			return ctx.Err()
		case d, ok := <-msgs:
			if !ok {
				return nil
			}

			c.logger.DebugContext(workCtx, "received a message: %s", d.Body)

			logData := func(args ...any) []any {
				return append([]any{
					"consumer", c.name,
					"msg", d.Body,
				}, args...)
			}

			var envlp Envelope
			err := json.Unmarshal(d.Body, &envlp)
			if err == nil {
				err = c.handler.Handle(workCtx, envlp)
			}
			if err != nil {
				c.logger.ErrorContext(workCtx, "rabbitmq consumer: handle message", logData("err", err)...)
				if err := d.Nack(false, false); err != nil {
					return fmt.Errorf("reject delivery: %w", err)
				}
				continue
			}
			if err := d.Ack(false); err != nil {
				return fmt.Errorf("acknowledge delivery: %w", err)
			}
		}
	}
}

type Handler interface {
	Handle(ctx context.Context, msg Envelope) error
}

type ConsumerConfig struct {
	Exchanges []XConfig
	QName     string
}

type XConfig struct {
	Name        string
	BindingKeys []string
}

// func NewConsumerConfigs(consumers Consumers) ConsumerConfigs {
// 	return ConsumerConfigs{
// 		rabbitmq.QNameRealtimeBroadcastDelivery: {
// 			exchanges: []xConfig{
// 				{
// 					name: rabbitmq.XNameConversationEvents,
// 				},
// 			},
// 			qName:       rabbitmq.QNameRealtimeBroadcastDelivery,
// 			handlerFunc: consumers.RealTimeDeliveryPeers.Handle,
// 		},
// 		rabbitmq.QNameRealtimePersonalDelivery: {
// 			exchanges: []xConfig{
// 				{
// 					name:        rabbitmq.XNameConversationEvents,
// 					bindingKeys: []string{"direct-started.v1"},
// 				},
// 			},
// 			qName: rabbitmq.QNameRealtimePersonalDelivery,
// 		},
// 	}
// }
