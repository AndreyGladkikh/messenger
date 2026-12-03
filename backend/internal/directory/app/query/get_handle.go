package query

import (
	"context"
	"messenger/messenger/internal/directory/app/port"
	"messenger/messenger/internal/shared/app/query"
	"uuid"
)

var _ query.Query = GetHandle{}

const GetHandleName = "directory.GetHandle.v1"

type GetHandle struct {
	TargetID uuid.UUID
	TargetType string
}

func (GetHandle) Name() string {
	return GetHandleName
}

type GetHandleHandler struct {
	directoryReader port.DirectoryReader
}

func NewGetHandleHandler(
	directoryReader port.DirectoryReader,
) *GetHandleHandler{
	return &GetHandleHandler{
		directoryReader: directoryReader,
	}
}

func (h *GetHandleHandler) Handle(ctx context.Context, qry GetHandle) (*string, error) {
	handle, err := h.directoryReader.GetHandle(ctx, qry.TargetID, qry.TargetType)
	if err != nil {
		return nil, err
	}

	return handle, nil
}