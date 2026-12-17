import { siteConfig } from '../config/site'

type CacheEntry<T> = {
  savedAt: number
  ttlMs: number
  value: T
}

const memory = new Map<string, CacheEntry<unknown>>()

function storageAvailable(): boolean {
  try {
    const key = '__tdiwb_cache_test__'
    localStorage.setItem(key, '1')
    localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

function storageKey(key: string): string {
  return `tdiwb:cache:${key}`
}

export function cacheGet<T>(key: string): T | null {
  const mem = memory.get(key) as CacheEntry<T> | undefined
  if (mem && Date.now() - mem.savedAt < mem.ttlMs) {
    return mem.value
  }

  if (!storageAvailable()) return null
  try {
    const raw = localStorage.getItem(storageKey(key))
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEntry<T>
    if (Date.now() - parsed.savedAt >= parsed.ttlMs) {
      localStorage.removeItem(storageKey(key))
      return null
    }
    memory.set(key, parsed)
    return parsed.value
  } catch {
    return null
  }
}

export function cacheSet<T>(
  key: string,
  value: T,
  ttlMs: number = siteConfig.cacheTtlMs,
): void {
  const entry: CacheEntry<T> = { savedAt: Date.now(), ttlMs, value }
  memory.set(key, entry)
  if (!storageAvailable()) return
  try {
    localStorage.setItem(storageKey(key), JSON.stringify(entry))
  } catch {
    // Quota or private mode — memory cache still works for the session.
  }
}

export function cacheClear(prefix?: string): void {
  if (prefix) {
    for (const key of [...memory.keys()]) {
      if (key.startsWith(prefix)) memory.delete(key)
    }
  } else {
    memory.clear()
  }

  if (!storageAvailable()) return
  try {
    const remove: string[] = []
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i)
      if (!k?.startsWith('tdiwb:cache:')) continue
      const inner = k.slice('tdiwb:cache:'.length)
      if (!prefix || inner.startsWith(prefix)) remove.push(k)
    }
    remove.forEach((k) => localStorage.removeItem(k))
  } catch {
    // ignore
  }
}
