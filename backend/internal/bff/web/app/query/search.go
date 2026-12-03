package query

import (
	"context"
	"messenger/messenger/internal/bff/web/app/port"
	"messenger/messenger/internal/bff/web/app/view"
	"messenger/messenger/internal/shared/app/query"
	"uuid"
)

const SearchQueryName = "web_bff.Search.v1"

var _ query.Query = Search{}

type Search struct {
	Str string
}

func (s Search) Name() string {
	return SearchQueryName
}

type SearchResponse struct {
	Contacts []view.PeerItem
	Global   []view.PeerItem
	Messages []view.PeerItem
}

type GlobalSearchResultPeerItem struct {
	ID       uuid.UUID
	Type     string
	AvatarID *uuid.UUID
	Title    string
	Handle   string
}

type SearchHandler struct {
	directoryReader port.DirectoryReader
	mediaReader     port.MediaReader
}

func NewSearchHandler(
	directoryReader port.DirectoryReader,
	mediaReader port.MediaReader,
) *SearchHandler {
	return &SearchHandler{
		directoryReader: directoryReader,
		mediaReader:     mediaReader,
	}
}

func (h *SearchHandler) Handle(ctx context.Context, qry Search) (SearchResponse, error) {
	directoryEntries, err := h.directoryReader.Search(ctx, qry.Str)
	if err != nil {
		return SearchResponse{}, err
	}

	var avatarIDs []uuid.UUID
	for _, d := range directoryEntries {
		if d.AvatarID != nil {
			avatarIDs = append(avatarIDs, *d.AvatarID)
		}
	}

	avatarURLsByID, err := h.mediaReader.GetAvatarURLs(ctx, avatarIDs)

	peerItems := make([]view.PeerItem, 0, len(directoryEntries))
	for _, d := range directoryEntries {
		var avatarURL *string
		if d.AvatarID != nil {
			if url, ok := avatarURLsByID[*d.AvatarID]; ok {
				avatarURL = &url
			}
		}

		peerItems = append(peerItems, view.PeerItem{
			ID:        d.ID,
			Type:      d.Type,
			Title:     d.DisplayName,
			Handle:    d.Handle,
			AvatarURL: avatarURL,
		})
	}

	return SearchResponse{
		Global: peerItems,
	}, nil
}
