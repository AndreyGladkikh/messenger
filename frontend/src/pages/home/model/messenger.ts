export type MessageStatus = 'local-preview' | 'sent' | 'delivered' | 'read'

export type Attachment = {
  kind: 'file' | 'voice'
  name: string
  meta: string
}

export type Message = {
  id: string
  authorId: string
  text: string
  time: string
  outgoing: boolean
  status?: MessageStatus
  attachment?: Attachment
}

export type Conversation = {
  id: string
  name: string
  initials: string
  kind: 'direct' | 'group'
  online?: boolean
  lastSeen?: string
  members?: number
  handle?: string
  commonCommunity?: string
  preview: string
  time: string
  unread: number
  muted?: boolean
  pinned?: boolean
  messages: Message[]
  files?: Attachment[]
}

export const currentUserName = 'Аня Соколова'

export const initialConversations: Conversation[] = [
  {
    id: 'anna-smirnova',
    name: 'Анна Смирнова',
    initials: 'АС',
    kind: 'direct',
    online: true,
    lastSeen: 'в сети',
    handle: 'anna.smirnova',
    commonCommunity: 'Дизайн-клуб',
    preview: 'Вы: Отлично, буду!',
    time: '14:26',
    unread: 0,
    pinned: true,
    files: [
      { kind: 'file', name: 'Программа встречи.pdf', meta: 'PDF · 1,8 МБ' },
      { kind: 'file', name: 'Референсы.zip', meta: 'ZIP · 12,4 МБ' },
    ],
    messages: [
      {
        id: 'anna-1',
        authorId: 'Анна Смирнова',
        text: 'Привет! Собрала материалы для встречи дизайн-клуба.',
        time: '14:20',
        outgoing: false,
      },
      {
        id: 'anna-2',
        authorId: 'Анна Смирнова',
        text: '',
        time: '14:21',
        outgoing: false,
        attachment: { kind: 'file', name: 'Программа встречи.pdf', meta: 'PDF · 1,8 МБ' },
      },
      {
        id: 'anna-3',
        authorId: currentUserName,
        text: 'Спасибо! Посмотрю сегодня. Во сколько начинаем?',
        time: '14:23',
        outgoing: true,
        status: 'read',
      },
      {
        id: 'anna-4',
        authorId: 'Анна Смирнова',
        text: 'В субботу в 12:00. Ссылку отправлю в канал «Встречи».',
        time: '14:24',
        outgoing: false,
      },
      {
        id: 'anna-5',
        authorId: currentUserName,
        text: 'Отлично, буду! Подготовлю пару примеров.',
        time: '14:26',
        outgoing: true,
        status: 'read',
      },
    ],
  },
  {
    id: 'mikhail-orlov',
    name: 'Михаил Орлов',
    initials: 'МО',
    kind: 'direct',
    lastSeen: 'был недавно',
    preview: 'Посмотри новую подборку',
    time: '13:58',
    unread: 2,
    messages: [{ id: 'mikhail-1', authorId: 'Михаил Орлов', text: 'Посмотри новую подборку', time: '13:58', outgoing: false }],
  },
  {
    id: 'elena-volkova',
    name: 'Елена Волкова',
    initials: 'ЕВ',
    kind: 'direct',
    lastSeen: 'была сегодня',
    preview: 'Спасибо за помощь!',
    time: '12:42',
    unread: 0,
    messages: [{ id: 'elena-1', authorId: 'Елена Волкова', text: 'Спасибо за помощь!', time: '12:42', outgoing: false }],
  },
  {
    id: 'design-team',
    name: 'Дизайн-команда',
    initials: 'ДК',
    kind: 'group',
    members: 8,
    lastSeen: 'активны сегодня',
    preview: 'Мария: Добавила комментарии',
    time: '11:20',
    unread: 4,
    messages: [{ id: 'design-1', authorId: 'Мария', text: 'Добавила комментарии', time: '11:20', outgoing: false }],
  },
  {
    id: 'ivan-petrov',
    name: 'Иван Петров',
    initials: 'ИП',
    kind: 'direct',
    lastSeen: 'был вчера',
    preview: 'Договорились',
    time: 'Вчера',
    unread: 0,
    muted: true,
    messages: [{ id: 'ivan-1', authorId: 'Иван Петров', text: 'Договорились', time: '18:10', outgoing: false }],
  },
  {
    id: 'sasha-li',
    name: 'Саша Ли',
    initials: 'СЛ',
    kind: 'direct',
    lastSeen: 'была вчера',
    preview: 'Отправила фотографии',
    time: 'Вчера',
    unread: 0,
    messages: [{ id: 'sasha-1', authorId: 'Саша Ли', text: 'Отправила фотографии', time: '17:45', outgoing: false }],
  },
]

export function previewUnreadCount(conversations: Conversation[]) {
  return conversations.reduce((count, conversation) => count + (conversation.unread > 0 ? 1 : 0), 0)
}
