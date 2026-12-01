import { MessageCircleMore } from 'lucide-react'
import { Button } from '@/shared/ui/button'

type EmptyConversationProps = {
  onChooseFirst: () => void
}

export function EmptyConversation({ onChooseFirst }: EmptyConversationProps) {
  return (
    <section className="hidden h-full min-w-0 flex-1 items-center justify-center bg-card p-8 text-center md:flex md:rounded-2xl">
      <div className="flex max-w-sm flex-col items-center gap-4">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <MessageCircleMore className="size-7" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="text-xl leading-7 font-semibold">Выберите разговор</h2>
          <p className="text-sm leading-5 text-muted-foreground">Откройте беседу из списка, чтобы прочитать сообщения или продолжить демонстрационный разговор.</p>
        </div>
        <Button onClick={onChooseFirst}>Открыть Анну</Button>
      </div>
    </section>
  )
}
