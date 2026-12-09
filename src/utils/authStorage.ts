export const sessionKey = 'miku51.auth.session.v1'
const demoDisabledKey = 'miku51.auth.demo-disabled.v1'

// null means no saved session. undefined means storage could not be trusted or accessed.
export function readUserId(): string | null | undefined {
  let raw: string | null
  try {
    raw = localStorage.getItem(sessionKey)
  } catch {
    return undefined
  }
  if (raw === null) return null

  try {
    const value: unknown = JSON.parse(raw)
    if (typeof value === 'object' && value !== null && Object.keys(value).length === 1 &&
        Object.hasOwn(value, 'userId') && 'userId' in value && typeof value.userId === 'string' && value.userId.trim()) {
      return value.userId
    }
  } catch {
    // Malformed JSON is discarded with the other invalid records.
  }
  clearUserId()
  return undefined
}

export function saveUserId(userId: string) {
  try {
    localStorage.setItem(sessionKey, JSON.stringify({ userId }))
  } catch {
    // The provider can still hold the session in memory for this page load.
  }
}

export function clearUserId() {
  try {
    localStorage.removeItem(sessionKey)
  } catch {
    // The provider still clears its current session.
  }
}

export function canStartDemo() {
  try {
    return localStorage.getItem(demoDisabledKey) === null
  } catch {
    return false
  }
}

export function disableDemo() {
  try {
    localStorage.setItem(demoDisabledKey, '1')
  } catch {
    // A browser that blocks storage cannot keep the demo preference across reloads.
  }
}
