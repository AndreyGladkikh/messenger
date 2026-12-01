import { MessageCircleMore, UsersRound } from 'lucide-react'
import { Button } from '@/shared/ui/button'

type CommunityUnavailableProps = {
  onOpenPersonal: () => void
}

export function CommunityUnavailable({ onOpenPersonal }: CommunityUnavailableProps) {
  return (
    <section className="hidden h-full min-w-0 flex-1 items-center justify-center overflow-y-auto bg-card p-8 text-center md:flex md:rounded-2xl">
      <div className="flex max-w-md flex-col items-center gap-5">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <UsersRound className="size-7" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="text-xl leading-7 font-semibold">Сообщества ещё не подключены</h2>
          <p className="text-sm leading-5 text-muted-foreground">
            Для каналов нужны серверные данные об участии, ролях и правах публикации. Интерфейс не показывает вымышленные каналы до появления этих контрактов.
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={onOpenPersonal}>
          <MessageCircleMore data-icon="inline-start" aria-hidden="true" />
          Открыть личные разговоры
        </Button>
      </div>
    </section>
  )
}
