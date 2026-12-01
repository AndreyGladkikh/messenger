import { ArrowDown, ArrowLeft, EllipsisVertical, FolderOpen, Paperclip, Search, SendHorizontal, Smile } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import type { EnterPreference } from '../model/preferences'
import type { Conversation, Message } from '../model/messenger'
import { useMediaQuery } from '../model/use-media-query'
import { Avatar } from './Avatar'
import { MessageBubble } from './MessageBubble'

type ConversationViewProps = {
  conversation: Conversation
  draft: string
  draftStored: boolean
  enterPreference: EnterPreference
  detailsOpen: boolean
  getScrollPosition: (conversationId: string) => number | undefined
  onDraftChange: (value: string) => void
  onSend: (text: string) => void
  onRead: (conversationId: string) => void
  onScrollPositionChange: (conversationId: string, scrollTop: number) => void
  onBack: () => void
  onOpenDetails: () => void
}

function sameMessageGroup(previous: Message | undefined, current: Message) {
  if (!previous || previous.authorId !== current.authorId) return false
  const [previousHour, previousMinute] = previous.time.split(':').map(Number)
  const [currentHour, currentMinute] = current.time.split(':').map(Number)
  if ([previousHour, previousMinute, currentHour, currentMinute].some(Number.isNaN)) return false
  const minutesApart = currentHour * 60 + currentMinute - (previousHour * 60 + previousMinute)
  return minutesApart >= 0 && minutesApart <= 5
}

export function ConversationView({
  conversation,
  draft,
  draftStored,
  enterPreference,
  detailsOpen,
  getScrollPosition,
  onDraftChange,
  onSend,
  onRead,
  onScrollPositionChange,
  onBack,
  onOpenDetails,
}: ConversationViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const nearBottom = useRef(true)
  const previousMessageCount = useRef(conversation.messages.length)
  const previousConversationId = useRef(conversation.id)
  const sentLocally = useRef(false)
  const materialsButtonRef = useRef<HTMLButtonElement>(null)
  const conversationTitleRef = useRef<HTMLHeadingElement>(null)
  const previousDetailsOpen = useRef(detailsOpen)
  const isCoarsePointer = useMediaQuery('(pointer: coarse)')
  const detailsDocked = useMediaQuery('(min-width: 1280px)')
  const [newMessageCount, setNewMessageCount] = useState(0)
  const [localNotice, setLocalNotice] = useState('')
  const isGroup = conversation.kind === 'group'

  useEffect(() => {
    const node = scrollRef.current
    if (!node) return
    const scrollPosition = getScrollPosition(conversation.id)
    let cancelled = false
    const restore = () => {
      if (cancelled) return
      node.scrollTop = scrollPosition ?? node.scrollHeight
      nearBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight <= 80
      setNewMessageCount(0)
    }
    const frame = requestAnimationFrame(restore)
    if (scrollPosition === undefined) {
      void document.fonts.ready.then(() => requestAnimationFrame(() => {
        if (!cancelled && nearBottom.current) restore()
      }))
    }
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      onScrollPositionChange(conversation.id, node.scrollTop)
    }
  }, [conversation.id, getScrollPosition, onScrollPositionChange])

  useEffect(() => {
    if (previousConversationId.current !== conversation.id) {
      previousConversationId.current = conversation.id
      previousMessageCount.current = conversation.messages.length
      return
    }
    const node = scrollRef.current
    const added = conversation.messages.length - previousMessageCount.current
    previousMessageCount.current = conversation.messages.length
    if (!node || added <= 0) return
    if (nearBottom.current || sentLocally.current) {
      sentLocally.current = false
      requestAnimationFrame(() => { node.scrollTop = node.scrollHeight })
    } else {
      setNewMessageCount((count) => count + added)
    }
  }, [conversation.id, conversation.messages.length])

  useEffect(() => {
    if (previousDetailsOpen.current && !detailsOpen) {
      requestAnimationFrame(() => {
        const materialsButton = materialsButtonRef.current
        if (materialsButton?.offsetParent) materialsButton.focus()
        else conversationTitleRef.current?.focus()
      })
    }
    previousDetailsOpen.current = detailsOpen
  }, [detailsOpen])

  useEffect(() => {
    if (conversation.unread <= 0 || (detailsOpen && !detailsDocked)) return
    const history = scrollRef.current
    const lastIncoming = [...conversation.messages].reverse().find((message) => !message.outgoing)
    if (!history || !lastIncoming) return
    const target = history.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(lastIncoming.id)}"]`)
    if (!target) return

    let readTimer: number | undefined
    const clearReadTimer = () => {
      if (readTimer !== undefined) window.clearTimeout(readTimer)
      readTimer = undefined
    }
    const assessVisibility = () => {
      clearReadTimer()
      if (document.visibilityState !== 'visible') return
      const historyRect = history.getBoundingClientRect()
      const messageRect = target.getBoundingClientRect()
      const visibleHeight = Math.max(0, Math.min(historyRect.bottom, messageRect.bottom) - Math.max(historyRect.top, messageRect.top))
      const requiredHeight = Math.min(messageRect.height * 0.5, historyRect.height * 0.5)
      if (visibleHeight < requiredHeight) return
      readTimer = window.setTimeout(() => {
        if (document.visibilityState === 'visible') onRead(conversation.id)
      }, 1000)
    }

    assessVisibility()
    history.addEventListener('scroll', assessVisibility, { passive: true })
    document.addEventListener('visibilitychange', assessVisibility)
    window.addEventListener('resize', assessVisibility)
    return () => {
      clearReadTimer()
      history.removeEventListener('scroll', assessVisibility)
      document.removeEventListener('visibilitychange', assessVisibility)
      window.removeEventListener('resize', assessVisibility)
    }
  }, [conversation.id, conversation.messages, conversation.unread, detailsDocked, detailsOpen, onRead])

  function submit() {
    const text = draft.trim()
    if (!text) return
    sentLocally.current = true
    onSend(text)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229 || event.repeat || isCoarsePointer) return
    const shouldSend = enterPreference === 'send'
      ? event.key === 'Enter' && !event.shiftKey
      : event.key === 'Enter' && (event.ctrlKey || event.metaKey)
    if (shouldSend) {
      event.preventDefault()
      submit()
    }
  }

  function moveToLatest() {
    const node = scrollRef.current
    if (!node) return
    node.scrollTop = node.scrollHeight
    nearBottom.current = true
    setNewMessageCount(0)
  }

  return (
    <section aria-labelledby="conversation-title" className="@container/conversation relative flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-card md:rounded-2xl">
      <header className="flex min-h-16 items-center gap-3 border-b border-border px-3 py-2 md:min-h-18 md:px-5">
        <Button type="button" variant="ghost" size="icon" onClick={onBack} className="md:hidden" aria-label="К списку личных чатов">
          <ArrowLeft aria-hidden="true" />
        </Button>
        <button type="button" className="focus-ring hidden size-11 items-center justify-center rounded-full min-[390px]:flex" aria-label={`Открыть профиль: ${conversation.name}`} onClick={onOpenDetails}>
          <Avatar initials={conversation.initials} online={conversation.online} size="header" />
        </button>
        <button type="button" onClick={onOpenDetails} className="focus-ring flex min-h-11 min-w-0 flex-1 flex-col justify-center rounded-md text-left">
            <h2 ref={conversationTitleRef} id="conversation-title" tabIndex={-1} className="line-clamp-2 text-base leading-6 font-semibold md:text-xl md:leading-7">{conversation.name}</h2>
          <p className={cn('truncate text-sm leading-5', conversation.online ? 'text-success' : 'text-muted-foreground')}>
            {isGroup ? `${conversation.members} участников · ${conversation.lastSeen ?? ''}` : conversation.lastSeen ?? 'статус неизвестен'}
          </p>
        </button>
        <div className="ml-auto flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label="Поиск в беседе" onClick={() => setLocalNotice('Поиск внутри беседы появится после подключения истории сообщений.')}>
            <Search aria-hidden="true" />
          </Button>
          <Button ref={materialsButtonRef} type="button" variant={detailsOpen ? 'secondary' : 'ghost'} size="icon" aria-pressed={detailsOpen} aria-label="Материалы беседы" onClick={onOpenDetails} className="hidden sm:inline-flex @min-[40rem]/conversation:w-auto @min-[40rem]/conversation:px-4">
            <FolderOpen aria-hidden="true" />
            <span className="hidden @min-[40rem]/conversation:inline">Материалы</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon" aria-label="Действия с беседой" />}>
              <EllipsisVertical aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8} className="w-52">
              <DropdownMenuItem className="sm:hidden" onClick={() => setLocalNotice('Поиск внутри беседы появится после подключения истории сообщений.')}>
                <Search aria-hidden="true" />
                Поиск в беседе
              </DropdownMenuItem>
              <DropdownMenuItem className="sm:hidden" onClick={onOpenDetails}>
                <FolderOpen aria-hidden="true" />
                Материалы
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onOpenDetails}>
                <FolderOpen aria-hidden="true" />
                Сведения о беседе
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="border-b border-border bg-warning-subtle px-4 py-2 text-center text-xs leading-4 text-warning" role="status">
        Локальный предпросмотр: новые сообщения не отправляются на сервер и исчезнут после перезагрузки.
      </div>
      {localNotice ? <p role="status" className="border-b border-border bg-info-subtle px-4 py-2 text-sm text-info">{localNotice}</p> : null}

      <div
        ref={scrollRef}
        className="scrollbar-slim flex-1 overflow-y-auto overscroll-contain px-3 py-4 md:px-4 lg:px-6"
        role="log"
        aria-label={`Переписка: ${conversation.name}`}
        aria-live="off"
        onScroll={(event) => {
          const node = event.currentTarget
          nearBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight <= 80
          onScrollPositionChange(conversation.id, node.scrollTop)
          if (nearBottom.current) setNewMessageCount(0)
        }}
      >
        <div className="mx-auto flex max-w-[55rem] flex-col">
          <div className="my-2 flex items-center gap-3" role="separator" aria-label="Сегодня">
            <span className="h-px flex-1 bg-border" />
            <span className="rounded-full bg-secondary px-3 py-1 text-xs leading-4 text-muted-foreground">Сегодня</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          {conversation.messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              showAuthor={!sameMessageGroup(conversation.messages[index - 1], message)}
              grouped={sameMessageGroup(conversation.messages[index - 1], message)}
              isGroup={isGroup}
            />
          ))}
        </div>
      </div>

      {newMessageCount > 0 ? (
        <Button type="button" onClick={moveToLatest} className="absolute right-4 bottom-28 shadow-lg">
          <ArrowDown data-icon="inline-start" aria-hidden="true" />
          Новые сообщения · {newMessageCount}
        </Button>
      ) : null}

      <footer className="border-t border-border px-3 py-3 md:px-4 lg:px-6">
        <div className="mx-auto flex max-w-[55rem] items-end gap-2">
          <Button type="button" variant="secondary" size="icon" aria-label="Прикрепить файл" onClick={() => setLocalNotice('Вложения появятся после подключения серверной загрузки файлов.')}>
            <Paperclip aria-hidden="true" />
          </Button>
          <div className="flex min-w-0 flex-1 items-end rounded-2xl border border-input bg-secondary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
            <label htmlFor="message-composer" className="sr-only">Сообщение для {conversation.name}</label>
            <textarea
              id="message-composer"
              value={draft}
              onChange={(event) => {
                onDraftChange(event.target.value)
                event.target.style.height = 'auto'
                event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`
              }}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder={isGroup ? `Сообщение в ${conversation.name}` : `Написать ${conversation.name.split(' ')[0]}…`}
              aria-label="Текст сообщения"
              className="max-h-[min(10rem,35dvh)] min-h-11 w-full resize-none bg-transparent px-4 py-2.5 text-base leading-6 text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <Button type="button" variant="ghost" size="icon" className="m-0 hidden shrink-0 @min-[30rem]/conversation:inline-flex" aria-label="Эмодзи" onClick={() => setLocalNotice('Выбор эмодзи пока недоступен в демонстрационном режиме.')}>
              <Smile aria-hidden="true" />
            </Button>
          </div>
          <Button type="button" size="icon" onClick={submit} disabled={!draft.trim()} aria-label="Отправить сообщение">
            <SendHorizontal aria-hidden="true" />
          </Button>
        </div>
        <div className="mx-auto mt-2 flex max-w-[55rem] flex-wrap items-center justify-between gap-2 text-xs leading-4 text-muted-foreground">
          <span>{isCoarsePointer ? 'Отправка — отдельной кнопкой' : enterPreference === 'send' ? 'Enter — отправить · Shift+Enter — новая строка' : 'Ctrl/⌘+Enter — отправить · Enter — новая строка'}</span>
          <span className={draftStored ? 'text-success' : 'text-destructive'}>{draftStored ? 'Черновик сохранён' : 'Не удалось сохранить черновик'}</span>
        </div>
      </footer>
    </section>
  )
}
