import { CheckCheck, FileText, Play } from 'lucide-react'
import { cn } from '@/shared/lib'
import type { Message } from '../model/messenger'
import { Avatar } from './Avatar'

function initialsFrom(name: string) {
  return name.split(' ').slice(0, 2).map((part) => Array.from(part)[0]).join('').toUpperCase()
}

type MessageBubbleProps = {
  message: Message
  showAuthor: boolean
  isGroup: boolean
  grouped: boolean
}

export function MessageBubble({ message, showAuthor, isGroup, grouped }: MessageBubbleProps) {
  const { outgoing, attachment } = message
  const status = message.status === 'local-preview'
    ? 'Сохранено только в этом демо'
    : message.status === 'read'
      ? 'Прочитано'
      : message.status === 'delivered'
        ? 'Доставлено'
        : message.status === 'sent'
          ? 'Отправлено'
          : undefined

  return (
    <article
      data-message-id={message.id}
      className={cn(
        'flex items-end gap-2',
        grouped ? 'mt-1' : 'mt-4',
        outgoing && !isGroup ? 'justify-end' : 'justify-start',
      )}
      aria-label={`Сообщение от ${message.authorId}, ${message.time}`}
    >
      {!outgoing ? (
        <span className={cn('mb-1', showAuthor ? 'opacity-100' : 'invisible')} aria-hidden={!showAuthor}>
          <Avatar initials={initialsFrom(message.authorId)} size="message" />
        </span>
      ) : null}

      <div
        className={cn(
          'flex max-w-[80%] flex-col gap-2 rounded-2xl px-4 py-3 text-base leading-6 text-message-foreground sm:max-w-[min(40rem,80%)]',
          outgoing ? 'bg-message-outgoing' : 'bg-message-incoming',
        )}
      >
        {!outgoing && isGroup && showAuthor ? (
          <span className="text-sm leading-5 font-semibold text-accent-foreground">{message.authorId}</span>
        ) : null}

        {message.text ? <p className="m-0 whitespace-pre-wrap break-words">{message.text}</p> : null}

        {attachment?.kind === 'file' ? (
          <div className="flex min-h-18 min-w-0 items-center gap-3 rounded-xl bg-card px-3 py-2 ring-1 ring-border">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <FileText className="size-5" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm leading-5 font-semibold">{attachment.name}</span>
              <span className="text-xs leading-4 text-message-meta">{attachment.meta}</span>
            </span>
          </div>
        ) : null}

        {attachment?.kind === 'voice' ? (
          <div className="flex min-h-11 items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full bg-card text-accent-foreground">
              <Play className="size-4" aria-hidden="true" />
            </span>
            <span className="text-sm text-message-meta">{attachment.meta}</span>
          </div>
        ) : null}

        <span className="flex items-center gap-1 self-end text-xs leading-4 text-message-meta tabular-nums">
          {message.time}
          {outgoing && status ? <CheckCheck className="size-4" strokeWidth={1.75} aria-hidden="true" /> : null}
          {outgoing && status ? <span className="sr-only">{status}</span> : null}
        </span>
        {message.status === 'local-preview' ? (
          <span className="text-right text-xs leading-4 text-warning">Демонстрация · не отправлено на сервер</span>
        ) : null}
      </div>
    </article>
  )
}
