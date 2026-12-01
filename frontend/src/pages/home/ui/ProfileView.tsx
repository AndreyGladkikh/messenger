import { ArrowLeft } from 'lucide-react'
import type { Profile } from '@/entities/profile'
import { Button } from '@/shared/ui/button'
import { Avatar } from './Avatar'

type ProfileViewProps = { profile: Profile; onBack: () => void }

export function ProfileView({ profile, onBack }: ProfileViewProps) {
  const initials = profile.displayName.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join('').toUpperCase()
  return (
    <section className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-card md:rounded-2xl">
      <header className="flex min-h-16 items-center gap-3 border-b border-border px-3 md:min-h-18 md:px-5">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Назад"><ArrowLeft aria-hidden="true" /></Button>
        <h2 className="text-xl font-semibold">Мой профиль</h2>
      </header>
      <div className="scrollbar-slim flex flex-1 justify-center overflow-y-auto p-6">
        <div className="flex w-full max-w-lg flex-col items-center gap-6 rounded-2xl bg-secondary p-6 text-center">
          <Avatar initials={initials} src={profile.avatarUrl} alt={`Фото профиля: ${profile.displayName}`} size="profile" />
          <div className="flex flex-col gap-1">
            <h3 className="text-2xl leading-8 font-semibold">{profile.displayName}</h3>
            {profile.handle ? <p className="text-sm text-muted-foreground">@{profile.handle}</p> : null}
          </div>
          {profile.bio ? <p className="text-base leading-6">{profile.bio}</p> : <p className="text-sm text-muted-foreground">Описание профиля не заполнено.</p>}
          <p className="rounded-xl bg-info-subtle px-4 py-3 text-sm leading-5 text-info">Редактирование станет доступно после обновления профиля и контракта аватара.</p>
        </div>
      </div>
    </section>
  )
}
