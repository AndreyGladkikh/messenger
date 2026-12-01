const keyFor = (accountId: string) => `messenger:drafts:${accountId}`

export function readDrafts(accountId: string): Record<string, string> {
  if (!accountId) return {}
  try {
    const stored = localStorage.getItem(keyFor(accountId))
    return stored ? JSON.parse(stored) as Record<string, string> : {}
  } catch {
    return {}
  }
}

export function persistDrafts(accountId: string, drafts: Record<string, string>) {
  if (!accountId) return true
  try {
    localStorage.setItem(keyFor(accountId), JSON.stringify(drafts))
    return true
  } catch {
    return false
  }
}

export function clearDrafts(accountId: string) {
  try {
    localStorage.removeItem(keyFor(accountId))
  } catch {
    // Logout must still complete if browser storage is unavailable.
  }
}
