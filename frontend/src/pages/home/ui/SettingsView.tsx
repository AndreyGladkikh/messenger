import { ArrowLeft, Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { Button } from '@/shared/ui/button'
import type { DensityPreference, EnterPreference, MessengerPreferences, ThemePreference } from '../model/preferences'

type SettingsViewProps = {
  preferences: MessengerPreferences
  onChange: (preferences: MessengerPreferences) => void
  onBack: () => void
}

const themes: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Системная' },
  { value: 'light', label: 'Светлая' },
  { value: 'dark', label: 'Тёмная' },
]
const densities: { value: DensityPreference; label: string }[] = [
  { value: 'comfortable', label: 'Обычная' },
  { value: 'compact', label: 'Компактная' },
]
const enterModes: { value: EnterPreference; label: string; description: string }[] = [
  { value: 'send', label: 'Enter отправляет', description: 'Shift+Enter добавляет новую строку' },
  { value: 'newline', label: 'Enter переносит строку', description: 'Ctrl/⌘+Enter отправляет сообщение' },
]

export function SettingsView({ preferences, onChange, onBack }: SettingsViewProps) {
  return (
    <section className="flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-card md:rounded-2xl">
      <header className="flex min-h-16 items-center gap-3 border-b border-border px-3 md:min-h-18 md:px-5">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Назад"><ArrowLeft aria-hidden="true" /></Button>
        <h2 className="text-xl font-semibold">Настройки представления</h2>
      </header>
      <div className="scrollbar-slim flex flex-1 justify-center overflow-y-auto p-5 md:p-8">
        <div className="flex w-full max-w-2xl flex-col gap-8">
          <PreferenceGroup title="Тема">
            {themes.map((item) => (
              <Choice key={item.value} selected={preferences.theme === item.value} label={item.label} onClick={() => onChange({ ...preferences, theme: item.value })} />
            ))}
          </PreferenceGroup>
          <PreferenceGroup title="Плотность списка" description="Компактный режим включается только для точного указателя; размер текста и целей не уменьшается.">
            {densities.map((item) => (
              <Choice key={item.value} selected={preferences.density === item.value} label={item.label} onClick={() => onChange({ ...preferences, density: item.value })} />
            ))}
          </PreferenceGroup>
          <PreferenceGroup title="Клавиша Enter">
            {enterModes.map((item) => (
              <Choice key={item.value} selected={preferences.enter === item.value} label={item.label} description={item.description} onClick={() => onChange({ ...preferences, enter: item.value })} />
            ))}
          </PreferenceGroup>
        </div>
      </div>
    </section>
  )
}

function PreferenceGroup({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h3 className="text-base leading-6 font-semibold">{title}</h3>
        {description ? <p className="text-sm leading-5 text-muted-foreground">{description}</p> : null}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Choice({ selected, label, description, onClick }: { selected: boolean; label: string; description?: string; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={cn('focus-ring flex min-h-14 items-center gap-3 rounded-xl border px-4 py-3 text-left', selected ? 'border-accent-foreground bg-accent' : 'border-border bg-secondary hover:bg-surface-hover')}>
      <span className={cn('flex size-5 items-center justify-center rounded-full border', selected ? 'border-accent-foreground bg-accent-foreground text-card' : 'border-input')}>
        {selected ? <Check className="size-3.5" aria-hidden="true" /> : null}
      </span>
      <span className="flex flex-col">
        <span className="text-sm font-medium">{label}</span>
        {description ? <span className="text-xs leading-4 text-muted-foreground">{description}</span> : null}
      </span>
    </button>
  )
}
