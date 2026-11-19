export type SearchPeer = {
  id: string
  type: string
  title: string
  avatarUrl?: string
  handle?: string
  preview?: string
  previewTime?: string
  unreadCount?: number
}

export type SearchResponse = {
  contacts?: SearchPeer[]
  global?: SearchPeer[]
  messages?: SearchPeer[]
}
