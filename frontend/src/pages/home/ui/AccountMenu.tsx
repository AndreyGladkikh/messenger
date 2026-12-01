import { LogOut, Settings, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useSignOut } from '@/features/auth'
import type { Profile } from '@/entities/profile'
import { clearDrafts } from '../model/drafts'
import { Alert, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { Avatar } from './Avatar'

type AccountMenuProps = {
  accountId: string
  profile: Profile
}

export function AccountMenu({ accountId, profile }: AccountMenuProps) {
  const navigate = useNavigate()
  const signOut = useSignOut()
  const displayName = profile.displayName
  const initials = displayName.trim().split(/\s+/).slice(0, 2)
    .map((word) => Array.from(word)[0]).join('').toUpperCase()

  function handleSignOut() {
    if (signOut.isPending) return

    signOut.mutate(undefined, {
      onSuccess: () => {
        clearDrafts(accountId)
        void navigate('/auth/login', { replace: true })
      },
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" className="h-auto w-full justify-start gap-3 px-2 py-2" />}
        aria-label="Account menu"
      >
        <Avatar initials={initials} src={profile.avatarUrl} alt={`${displayName} profile photo`} size="md" />
        <span className="flex min-w-0 flex-1 flex-col items-start">
          <span className="truncate text-sm font-semibold">Мой профиль</span>
          <span className="truncate text-xs font-normal text-muted-foreground">{displayName}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" sideOffset={12} className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block break-words">{displayName}</span>
            {profile.handle ? <span className="block break-words">@{profile.handle}</span> : null}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => void navigate('/profile')}>
            <UserRound aria-hidden="true" />
            Профиль
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => void navigate('/settings')}>
            <Settings aria-hidden="true" />
            Настройки
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            aria-label={signOut.isPending ? 'Signing out…' : 'Sign out'}
            closeOnClick={false}
            disabled={signOut.isPending}
            onClick={handleSignOut}
          >
            <LogOut aria-hidden="true" />
            {signOut.isPending ? 'Выходим…' : 'Выйти'}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        {signOut.isError && (
          <Alert variant="destructive" className="mt-1">
            <AlertDescription>Could not sign out. Please try again.</AlertDescription>
          </Alert>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
