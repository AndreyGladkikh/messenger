import type { SearchPeer, SearchResponse } from '../model/search'
import { Avatar } from './Avatar'

type SearchResultsProps = {
  results: SearchResponse
}

const sections: { key: keyof SearchResponse, title: string }[] = [
  { key: 'contacts', title: 'Контакты' },
  { key: 'global', title: 'Глобальный поиск' },
  { key: 'messages', title: 'Сообщения' },
]

function initialsFor(title: string) {
  return title.trim().split(/\s+/).slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join('')
    .toUpperCase()
}

function displayHandle(handle: string) {
  return `@${handle.replace(/^@+/, '')}`
}

function SearchResult({ peer }: { peer: SearchPeer }) {
  return (
    <li className="flex items-center gap-3 rounded-xl px-2 py-2.5">
      <Avatar
        initials={initialsFor(peer.title)}
        src={peer.avatarUrl}
        alt={`Фото профиля: ${peer.title}`}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-medium text-foreground">{peer.title}</span>
        {peer.handle ? (
          <span className="truncate text-xs text-muted-foreground">
            {displayHandle(peer.handle)}
          </span>
        ) : null}
        {peer.preview ? (
          <span className="truncate text-xs text-muted-foreground">{peer.preview}</span>
        ) : null}
      </div>
    </li>
  )
}

export function SearchResults({ results }: SearchResultsProps) {
  return (
    <div className="flex flex-col gap-4" aria-label="Результаты поиска">
      {sections.map((section) => {
        const peers = results[section.key] ?? []
        if (peers.length === 0) return null

        return (
          <section key={section.key} aria-labelledby={`search-section-${section.key}`}>
            <h2
              id={`search-section-${section.key}`}
              className="px-2 pb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
            >
              {section.title}
            </h2>
            <ul className="flex flex-col gap-0.5">
              {peers.map((peer) => <SearchResult key={`${peer.type}:${peer.id}`} peer={peer} />)}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
