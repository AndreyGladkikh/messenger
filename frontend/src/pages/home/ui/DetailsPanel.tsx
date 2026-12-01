import { Bell, FileArchive, FileText, UsersRound, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import type { Conversation } from '../model/messenger'
import { Avatar } from './Avatar'

type DetailsPanelProps = {
  conversation: Conversation
  onClose: () => void
  compactHeader?: boolean
}

export function DetailsPanel({ conversation, onClose, compactHeader = false }: DetailsPanelProps) {
  const [notifications, setNotifications] = useState(true)

  return (
    <aside aria-labelledby="details-title" className="scrollbar-slim flex h-full min-w-0 flex-col overflow-y-auto bg-card md:rounded-2xl">
      <header className="flex min-h-16 items-center gap-3 border-b border-border px-4 md:min-h-18 md:px-5">
        <h2 id="details-title" className="flex-1 text-xl leading-7 font-semibold">Материалы</h2>
        <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Закрыть материалы">
          <X aria-hidden="true" />
        </Button>
      </header>

      <div className="flex flex-col gap-6 p-5">
        <section className="flex items-center gap-4" aria-label="Собеседник">
          <Avatar initials={conversation.initials} online={conversation.online} size={compactHeader ? 'header' : 'profile'} />
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="truncate text-base leading-6 font-semibold">{conversation.name}</h3>
            {conversation.handle ? <p className="truncate text-sm leading-5 text-muted-foreground">@{conversation.handle}</p> : null}
          </div>
        </section>

        {conversation.commonCommunity ? (
          <section className="flex flex-col gap-3 border-t border-border pt-5" aria-labelledby="community-heading">
            <h3 id="community-heading" className="text-base leading-6 font-semibold">Общее сообщество</h3>
            <div className="flex min-h-11 items-center gap-3 rounded-xl bg-secondary px-3">
              <UsersRound className="size-5 text-accent-foreground" aria-hidden="true" />
              <span className="text-sm font-medium">{conversation.commonCommunity}</span>
            </div>
          </section>
        ) : null}

        <section className="flex flex-col gap-3 border-t border-border pt-5" aria-labelledby="media-heading">
          <h3 id="media-heading" className="text-base leading-6 font-semibold">Медиа</h3>
          <p className="rounded-xl bg-secondary px-4 py-6 text-center text-sm leading-5 text-muted-foreground">Медиа пока нет</p>
        </section>

        <section className="flex flex-col gap-3 border-t border-border pt-5" aria-labelledby="files-heading">
          <h3 id="files-heading" className="text-base leading-6 font-semibold">Файлы</h3>
          {conversation.files?.length ? (
            <ul className="flex flex-col gap-2">
              {conversation.files.map((file) => (
                <li key={file.name} className="flex min-h-18 items-center gap-3 rounded-xl bg-secondary px-3 py-2">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    {file.name.endsWith('.zip') ? <FileArchive className="size-5" aria-hidden="true" /> : <FileText className="size-5" aria-hidden="true" />}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-semibold">{file.name}</span>
                    <span className="text-xs leading-4 text-muted-foreground">{file.meta}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : <p className="rounded-xl bg-secondary px-4 py-6 text-center text-sm text-muted-foreground">Файлов пока нет</p>}
        </section>

        <section className="flex items-center gap-3 border-t border-border pt-5">
          <Bell className="size-5" aria-hidden="true" />
          <span className="flex flex-1 flex-col">
            <span id="notifications-label" className="text-sm font-medium">Уведомления</span>
            <span className="text-xs leading-4 text-muted-foreground">Локальная настройка предпросмотра</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-labelledby="notifications-label"
            aria-checked={notifications}
            onClick={() => setNotifications((value) => !value)}
            className="focus-ring relative flex min-h-11 min-w-11 items-center justify-end rounded-full"
          >
            <span className={notifications ? 'h-6 w-10 rounded-full bg-primary' : 'h-6 w-10 rounded-full border border-input bg-secondary'}>
              <span className={notifications ? 'mt-[3px] ml-[19px] block size-[18px] rounded-full bg-primary-foreground transition-transform' : 'mt-[3px] ml-[3px] block size-[18px] rounded-full bg-muted-foreground transition-transform'} />
            </span>
          </button>
        </section>
      </div>
    </aside>
  )
}
