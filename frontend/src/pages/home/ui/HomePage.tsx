import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLoaderData, useLocation, useNavigate } from 'react-router'
import type { Profile } from '@/entities/profile'
import { currentUserQueryKey, type Account } from '@/features/auth'
import { cn } from '@/shared/lib'
import { readDrafts, persistDrafts } from '../model/drafts'
import { currentUserName, initialConversations } from '../model/messenger'
import { applyTheme, persistPreferences, readPreferences, type MessengerPreferences } from '../model/preferences'
import { ChatList } from './ChatList'
import { CommunityUnavailable } from './CommunityUnavailable'
import { ConversationView } from './ConversationView'
import { EmptyConversation } from './EmptyConversation'
import { ProfileView } from './ProfileView'
import { ResponsiveDetails } from './ResponsiveDetails'
import { SettingsView } from './SettingsView'

function routeState(pathname: string) {
  const conversationMatch = pathname.match(/^\/chats\/([^/]+)/)
  return {
    activeId: conversationMatch?.[1],
    detailsOpen: Boolean(conversationMatch && pathname.endsWith('/materials')),
    section: pathname.startsWith('/communities') ? 'communities' as const : 'personal' as const,
    profileOpen: pathname === '/profile',
    settingsOpen: pathname === '/settings',
  }
}

export function HomePage() {
  const loadedProfile = useLoaderData<Profile>()
  const profile = loadedProfile?.displayName ? loadedProfile : { displayName: 'Мой профиль' }
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const accountId = queryClient.getQueryData<Account>(currentUserQueryKey)?.id ?? ''
  const route = routeState(location.pathname)
  const [chats, setChats] = useState(() => initialConversations)
  const [drafts, setDrafts] = useState<Record<string, string>>(() => readDrafts(accountId))
  const [draftStored, setDraftStored] = useState(true)
  const [preferences, setPreferences] = useState<MessengerPreferences>(() => readPreferences())
  const draftsAccountId = useRef(accountId)
  const scrollPositions = useRef<Record<string, number>>({})
  const active = chats.find((chat) => chat.id === route.activeId)
  const showListOnMobile = !route.activeId && !route.profileOpen && !route.settingsOpen

  useEffect(() => {
    applyTheme(preferences.theme)
    try {
      persistPreferences(preferences)
    } catch {
      // The visual preference still applies for this session.
    }
  }, [preferences])

  useEffect(() => {
    if (preferences.theme !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => applyTheme('system')
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [preferences.theme])

  useEffect(() => {
    if (route.activeId && !active) void navigate('/', { replace: true })
  }, [active, navigate, route.activeId])

  useEffect(() => {
    if (draftsAccountId.current === accountId) return
    draftsAccountId.current = accountId
    setDrafts(readDrafts(accountId))
    setDraftStored(true)
  }, [accountId])

  function selectChat(id: string) {
    void navigate(`/chats/${id}`)
  }

  function updateDraft(value: string) {
    if (!active) return
    setDrafts((current) => {
      const next = { ...current, [active.id]: value }
      setDraftStored(persistDrafts(accountId, next))
      return next
    })
  }

  function sendMessage(text: string) {
    if (!active) return
    const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    const messageId = `local-${crypto.randomUUID()}`
    setChats((current) => current.map((chat) => chat.id === active.id ? {
      ...chat,
      preview: `Вы: ${text}`,
      time,
      messages: [...chat.messages, {
        id: messageId,
        authorId: currentUserName,
        text,
        time,
        outgoing: true,
        status: 'local-preview' as const,
      }],
    } : chat))
    setDrafts((current) => {
      const next = { ...current, [active.id]: '' }
      setDraftStored(persistDrafts(accountId, next))
      return next
    })
  }

  function updatePreferences(next: MessengerPreferences) {
    setPreferences(next)
  }

  const markConversationRead = useCallback((conversationId: string) => {
    setChats((current) => current.map((chat) => (
      chat.id === conversationId && chat.unread > 0 ? { ...chat, unread: 0 } : chat
    )))
  }, [])

  const updateScrollPosition = useCallback((conversationId: string, scrollTop: number) => {
    scrollPositions.current[conversationId] = scrollTop
  }, [])

  const getScrollPosition = useCallback((conversationId: string) => scrollPositions.current[conversationId], [])

  return (
    <main className="flex h-dvh min-h-[32rem] gap-3 overflow-hidden bg-background md:p-3 lg:p-4" aria-label="Мессенджер">
      <a href="#messenger-content" className="fixed top-2 left-2 -translate-y-20 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground focus:translate-y-0">
        К сообщениям
      </a>

      <div className={cn('h-full w-full shrink-0 md:block md:w-auto', showListOnMobile ? 'block' : 'hidden')}>
        <ChatList
          accountId={accountId}
          profile={profile}
          conversations={chats}
          activeId={active?.id}
          section={route.section}
          density={preferences.density}
          onSelect={selectChat}
          onSectionChange={(section) => void navigate(section === 'personal' ? '/' : '/communities')}
        />
      </div>

      <div id="messenger-content" className={cn('h-full min-w-0 flex-1', showListOnMobile ? 'hidden md:block' : 'block')}>
        {route.profileOpen ? (
          <ProfileView profile={profile} onBack={() => void navigate('/')} />
        ) : route.settingsOpen ? (
          <SettingsView preferences={preferences} onChange={updatePreferences} onBack={() => void navigate('/')} />
        ) : route.section === 'communities' ? (
          <CommunityUnavailable onOpenPersonal={() => void navigate('/')} />
        ) : active ? (
          <div className="flex h-full min-w-0 gap-3">
            <div className={cn('h-full min-w-0 flex-1', route.detailsOpen ? 'hidden md:block' : 'block')}>
              <ConversationView
                conversation={active}
                draft={drafts[active.id] ?? ''}
                draftStored={draftStored}
                enterPreference={preferences.enter}
                detailsOpen={route.detailsOpen}
                getScrollPosition={getScrollPosition}
                onDraftChange={updateDraft}
                onSend={sendMessage}
                onRead={markConversationRead}
                onScrollPositionChange={updateScrollPosition}
                onBack={() => void navigate('/')}
                onOpenDetails={() => void navigate(`/chats/${active.id}/materials`)}
              />
            </div>
            <ResponsiveDetails
              open={route.detailsOpen}
              conversation={active}
              onClose={() => void navigate(`/chats/${active.id}`)}
            />
          </div>
        ) : (
          <EmptyConversation onChooseFirst={() => selectChat(initialConversations[0].id)} />
        )}
      </div>
    </main>
  )
}
