package messaging

import (
	"context"
	"encoding/json/v2"
	"fmt"
	directoryQry "messenger/messenger/internal/directory/app/query"
	"messenger/messenger/internal/directory/domain/model"
	"messenger/messenger/internal/directory/domain/model/user_profile"
	"messenger/messenger/internal/directory/infra/persistence"
	"messenger/messenger/internal/platform/rabbitmq"
	"messenger/messenger/internal/shared/app/event"
	appQry "messenger/messenger/internal/shared/app/query"
)

var _ rabbitmq.Handler = (*UserProfileSettedHandler)(nil)

type UserProfileSettedHandler struct {
	getHandle appQry.Handler[directoryQry.GetHandle, *string]
	queryService *persistence.QueryService
}

func NewUserProfileSettedHandler(
	getHandle appQry.Handler[directoryQry.GetHandle, *string],
	queryService *persistence.QueryService,
) *UserProfileSettedHandler {
	return &UserProfileSettedHandler{
		getHandle: getHandle,
		queryService: queryService,
	}
}

func (h *UserProfileSettedHandler) Handle(ctx context.Context, msg rabbitmq.Envelope) error {
	switch msg.Type {
	case user_profile.CreatedEventName:
		var envlp event.Envelope[user_profile.Created]
		err := json.Unmarshal(msg.Payload, &envlp)
		if err != nil {
			return err
		}

		evnt := envlp.Event

		handle, err := h.getHandle.Handle(ctx, directoryQry.GetHandle{TargetID: evnt.UserID, TargetType: string(model.TargetTypeUser)})
		if err != nil {
			return fmt.Errorf("get handle: %w", err)
		}

		err = h.queryService.UpsertSearchIndex(
			ctx,
			evnt.UserID,
			string(model.TargetTypeUser),
			handle,
			evnt.DisplayName,
			evnt.AvatarID,
		)
		if err != nil {
			return err
		}
	case user_profile.UpdatedEventName:
		var envlp event.Envelope[user_profile.Updated]
		err := json.Unmarshal(msg.Payload, &envlp)
		if err != nil {
			return err
		}

		evnt := envlp.Event

		handle, err := h.getHandle.Handle(ctx, directoryQry.GetHandle{TargetID: evnt.UserID, TargetType: string(model.TargetTypeUser)})
		if err != nil {
			return fmt.Errorf("get handle: %w", err)
		}

		err = h.queryService.UpsertSearchIndex(
			ctx,
			evnt.UserID,
			string(model.TargetTypeUser),
			handle,
			evnt.DisplayName,
			evnt.AvatarID,
		)
		if err != nil {
			return err
		}
	}
	return nil
}
