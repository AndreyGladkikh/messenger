export type ThemePreference = 'system' | 'light' | 'dark'
export type DensityPreference = 'comfortable' | 'compact'
export type EnterPreference = 'send' | 'newline'

export type MessengerPreferences = {
  theme: ThemePreference
  density: DensityPreference
  enter: EnterPreference
}

export const defaultPreferences: MessengerPreferences = {
  theme: 'system',
  density: 'comfortable',
  enter: 'send',
}

function isTheme(value: string | null): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark'
}

function isDensity(value: string | null): value is DensityPreference {
  return value === 'comfortable' || value === 'compact'
}

function isEnterPreference(value: string | null): value is EnterPreference {
  return value === 'send' || value === 'newline'
}

export function readPreferences(): MessengerPreferences {
  try {
    const theme = localStorage.getItem('messenger:theme')
    const density = localStorage.getItem('messenger:density')
    const enter = localStorage.getItem('messenger:enter')
    return {
      theme: isTheme(theme) ? theme : defaultPreferences.theme,
      density: isDensity(density) ? density : defaultPreferences.density,
      enter: isEnterPreference(enter) ? enter : defaultPreferences.enter,
    }
  } catch {
    return defaultPreferences
  }
}

export function applyTheme(theme: ThemePreference) {
  const useDark = theme === 'dark'
    || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', useDark)
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', useDark ? '#181614' : '#F4F0EB')
}

export function persistPreferences(preferences: MessengerPreferences) {
  localStorage.setItem('messenger:theme', preferences.theme)
  localStorage.setItem('messenger:density', preferences.density)
  localStorage.setItem('messenger:enter', preferences.enter)
}
