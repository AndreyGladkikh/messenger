package consumers

import (
	"messenger/messenger/internal/directory/domain/model/user_profile"
	directoryMessaging "messenger/messenger/internal/directory/infra/messaging"
	cnvEvent "messenger/messenger/internal/messaging/app/event"
	"messenger/messenger/internal/platform/logger"
	"messenger/messenger/internal/platform/rabbitmq"
	"messenger/messenger/internal/platform/rabbitmq/exchanges"
	"messenger/messenger/internal/platform/realtime"

	amqp "github.com/rabbitmq/amqp091-go"
)

const (
	ConsumerNameRealtimePersonalDelivery = "realtime:personal-delivery"
	ConsumerNameDirectoryUpdateSearchIndex = "directory:update-search-index"
)

type Consumers struct {
	RealtimePersonalDeliveryConsumer *RealtimePersonalDeliveryConsumer
	DirectoryUpdateSearchIndexConsumer *DirectoryUpdateSearchIndexConsumer
}

func ConsumerRunners(cnsmrs *Consumers) map[string]rabbitmq.ConsumerRunner {
	return map[string]rabbitmq.ConsumerRunner{
		ConsumerNameRealtimePersonalDelivery: cnsmrs.RealtimePersonalDeliveryConsumer,
		ConsumerNameDirectoryUpdateSearchIndex: cnsmrs.DirectoryUpdateSearchIndexConsumer,
	}
}

type RealtimePersonalDeliveryConsumer struct {
	*rabbitmq.Consumer
}

func NewRealtimePersonalDeliveryConsumer(
	logger *logger.Logger,
	rmqConn *amqp.Connection,
	handler *realtime.PersonalDeliveryHandler,
) (*RealtimePersonalDeliveryConsumer, func(), error) {
	cfg := rabbitmq.ConsumerConfig{
		Exchanges: []rabbitmq.XConfig{
			{
				Name:        exchanges.NameConversationIntegrationEvents,
				BindingKeys: []string{cnvEvent.DirectConversationStartedEventName},
			},
		},
		QName: rabbitmq.QNameRealtimePersonalDelivery,
	}

	c, cleanup, err := rabbitmq.NewConsumer(logger, rmqConn, handler, rabbitmq.QNameRealtimePersonalDelivery, cfg)
	if err != nil {
		return nil, nil, err
	}
	return &RealtimePersonalDeliveryConsumer{c}, cleanup, nil
}

type DirectoryUpdateSearchIndexConsumer struct {
	*rabbitmq.Consumer
}

func NewDirectoryUpdateSearchIndexConsumer(
	logger *logger.Logger,
	rmqConn *amqp.Connection,
	handler *directoryMessaging.UserProfileSettedHandler,
) (*DirectoryUpdateSearchIndexConsumer, func(), error) {
	cfg := rabbitmq.ConsumerConfig{
		Exchanges: []rabbitmq.XConfig{
			{
				Name:        exchanges.NameDirectoryIntegrationEvents,
				BindingKeys: []string{
					user_profile.CreatedEventName,
					user_profile.UpdatedEventName,
				},
			},
		},
		QName: rabbitmq.QNameDirectoryUpdateSearchIndex,
	}

	c, cleanup, err := rabbitmq.NewConsumer(logger, rmqConn, handler, rabbitmq.QNameDirectoryUpdateSearchIndex, cfg)
	if err != nil {
		return nil, nil, err
	}
	return &DirectoryUpdateSearchIndexConsumer{c}, cleanup, nil
}
