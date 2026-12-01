import { useQuery } from '@tanstack/react-query'
import { BellOff, MessageCircleMore, PenLine, Pin, Search, UsersRound, X } from 'lucide-react'
import { useState } from 'react'
import type { Profile } from '@/entities/profile'
import { cn } from '@/shared/lib'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { searchQuery } from '../api/search'
import type { Conversation } from '../model/messenger'
import { previewUnreadCount } from '../model/messenger'
import { useDebouncedSearchTerm } from '../model/use-debounced-search-term'
import { useMediaQuery } from '../model/use-media-query'
import { AccountMenu } from './AccountMenu'
import { Avatar } from './Avatar'
import { SearchResults } from './SearchResults'

type Filter = 'all' | 'unread' | 'groups'
type Section = 'personal' | 'communities'

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'unread', label: 'Непрочитанные' },
  { id: 'groups', label: 'Группы' },
]

type ChatListProps = {
  accountId: string
  profile: Profile
  conversations: Conversation[]
  activeId?: string
  section: Section
  density: 'comfortable' | 'compact'
  onSelect: (id: string) => void
  onSectionChange: (section: Section) => void
}

export function ChatList({
  accountId,
  profile,
  conversations,
  activeId,
  section,
  density,
  onSelect,
  onSectionChange,
}: ChatListProps) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [notice, setNotice] = useState('')
  const isCoarsePointer = useMediaQuery('(pointer: coarse)')
  const { trimmedValue, debouncedValue } = useDebouncedSearchTerm(query)
  const search = useQuery(searchQuery(accountId, debouncedValue))
  const isSearching = Boolean(trimmedValue)
  const isWaitingForResults = isSearching
    && (trimmedValue !== debouncedValue || search.isLoading || search.isFetching)
  const resultCount = (search.data?.contacts?.length ?? 0)
    + (search.data?.global?.length ?? 0)
    + (search.data?.messages?.length ?? 0)

  const visible = conversations.filter((chat) => {
    if (filter === 'unread' && chat.unread === 0) return false
    if (filter === 'groups' && chat.kind !== 'group') return false
    return true
  })
  const unreadConversations = previewUnreadCount(conversations)

  return (
    <aside
      aria-label="Список разговоров"
      className="flex h-full w-full min-w-0 flex-col overflow-hidden bg-card md:w-72 md:rounded-2xl lg:w-80"
    >
      <header className="flex flex-col gap-4 border-b border-border px-4 pt-4 pb-3">
        <div className="flex min-h-11 items-center gap-3">
          <span aria-hidden="true" className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <MessageCircleMore className="size-5" strokeWidth={2} />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl leading-7 font-semibold">Мессенджер</h1>
            <p className="truncate text-xs leading-4 text-muted-foreground">Предпросмотр интерфейса</p>
          </div>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label="Новый разговор"
            title="Создание разговоров появится после подключения серверного сценария"
            onClick={() => setNotice('Создание разговоров пока недоступно в демонстрационном режиме.')}
          >
            <PenLine aria-hidden="true" />
          </Button>
        </div>

        <nav aria-label="Разделы сообщений" className="grid grid-cols-2 rounded-xl bg-secondary p-1">
          <button
            type="button"
            aria-current={section === 'personal' ? 'page' : undefined}
            onClick={() => onSectionChange('personal')}
            className={cn(
              'focus-ring flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
              section === 'personal' ? 'bg-primary font-semibold text-primary-foreground' : 'hover:bg-surface-hover',
            )}
          >
            <MessageCircleMore className="size-4" aria-hidden="true" />
            Личные
            <span className={cn('text-xs tabular-nums', section === 'personal' ? 'text-primary-foreground' : 'text-muted-foreground')}>
              {unreadConversations}
            </span>
          </button>
          <button
            type="button"
            aria-current={section === 'communities' ? 'page' : undefined}
            onClick={() => onSectionChange('communities')}
            className={cn(
              'focus-ring flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors',
              section === 'communities' ? 'bg-primary font-semibold text-primary-foreground' : 'hover:bg-surface-hover',
            )}
          >
            <UsersRound className="size-4" aria-hidden="true" />
            Сообщества
          </button>
        </nav>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск людей и чатов"
            aria-label="Поиск"
            className="bg-secondary pr-11 pl-10"
          />
          {query ? (
            <button
              type="button"
              aria-label="Очистить поиск"
              onClick={() => setQuery('')}
              className="focus-ring absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {!isSearching && section === 'personal' ? (
          <div className="flex flex-wrap items-center gap-2" aria-label="Фильтр чатов">
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
                className={cn(
                  'focus-ring min-h-11 rounded-full px-4 text-sm font-medium transition-colors',
                  filter === item.id ? 'bg-accent text-accent-foreground' : 'bg-secondary text-muted-foreground hover:bg-surface-hover hover:text-foreground',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        ) : null}

        {notice ? (
          <p role="status" className="rounded-xl bg-warning-subtle px-3 py-2 text-sm text-warning">{notice}</p>
        ) : null}
      </header>

      <div className="scrollbar-slim flex-1 overflow-y-auto px-2 py-2">
        {section === 'communities' ? (
          <div className="flex min-h-56 flex-col items-center justify-center gap-3 px-6 text-center">
            <UsersRound className="size-8 text-accent-foreground" aria-hidden="true" />
            <h2 className="text-base font-semibold">Сообщества скоро появятся</h2>
            <p className="text-sm leading-5 text-muted-foreground">Серверные каналы и права участников ещё не подключены. Личные разговоры остаются доступны.</p>
            <Button variant="secondary" onClick={() => onSectionChange('personal')}>Вернуться в личные</Button>
          </div>
        ) : isWaitingForResults ? (
          <p role="status" className="px-2 py-8 text-center text-sm text-muted-foreground">Ищем…</p>
        ) : isSearching && search.isError ? (
          <Alert variant="destructive" className="mx-2 flex flex-col gap-3">
            <AlertDescription>Не удалось выполнить поиск.</AlertDescription>
            <Button variant="outline" size="sm" onClick={() => void search.refetch()}>Повторить</Button>
          </Alert>
        ) : isSearching && search.data ? (
          resultCount === 0 ? (
            <p role="status" className="px-2 py-8 text-center text-sm text-muted-foreground">Ничего не найдено</p>
          ) : <SearchResults results={search.data} />
        ) : visible.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="font-medium">{filter === 'unread' ? 'Все сообщения прочитаны' : 'Разговоров пока нет'}</p>
            <Button variant="secondary" onClick={() => setFilter('all')}>Показать все</Button>
          </div>
        ) : (
          <ul className="flex flex-col gap-1">
            {visible.map((chat) => {
              const isActive = chat.id === activeId
              return (
                <li key={chat.id} className="relative">
                  <button
                    type="button"
                    onClick={() => onSelect(chat.id)}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`${chat.name}. ${chat.unread ? `${chat.unread} непрочитанных сообщения.` : ''} ${chat.preview}`}
                    className={cn(
                      'focus-ring relative flex w-full items-center gap-3 rounded-xl px-3 text-left transition-colors',
                      density === 'compact' && !isCoarsePointer ? 'min-h-14 py-2' : 'min-h-18 py-3',
                      isActive ? 'bg-accent hover:bg-accent-hover' : 'hover:bg-surface-hover active:bg-surface-active',
                    )}
                  >
                    {isActive ? <span className="absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-accent-foreground" aria-hidden="true" /> : null}
                    <Avatar initials={chat.initials} online={chat.online} />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span className={cn('truncate text-base leading-6', chat.unread > 0 || isActive ? 'font-semibold' : 'font-medium')}>{chat.name}</span>
                        {chat.pinned ? <Pin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : null}
                        {chat.muted ? <BellOff className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : null}
                        <span className="ml-auto shrink-0 text-xs leading-4 text-muted-foreground tabular-nums">{chat.time}</span>
                      </span>
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-sm leading-5 text-muted-foreground">{chat.preview}</span>
                        {chat.unread > 0 ? (
                          <span className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground tabular-nums" aria-hidden="true">
                            {chat.unread > 99 ? '99+' : chat.unread}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <footer className="border-t border-border p-2">
        <AccountMenu accountId={accountId} profile={profile} />
      </footer>
    </aside>
  )
}
