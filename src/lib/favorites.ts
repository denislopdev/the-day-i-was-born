import type { HistoryItem } from '../types/history'

const KEY = 'tdiwb:favorites'

function readRaw(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as HistoryItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeRaw(items: HistoryItem[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // ignore quota
  }
}

export function listFavorites(): HistoryItem[] {
  return readRaw()
}

export function isFavorite(id: string): boolean {
  return readRaw().some((i) => i.id === id)
}

export function toggleFavorite(item: HistoryItem): HistoryItem[] {
  const current = readRaw()
  const exists = current.some((i) => i.id === item.id)
  const next = exists ? current.filter((i) => i.id !== item.id) : [item, ...current]
  writeRaw(next)
  return next
}

export function removeFavorite(id: string): HistoryItem[] {
  const next = readRaw().filter((i) => i.id !== id)
  writeRaw(next)
  return next
}
