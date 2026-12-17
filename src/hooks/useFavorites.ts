import { useCallback, useSyncExternalStore } from 'react'
import {
  isFavorite,
  listFavorites,
  removeFavorite,
  toggleFavorite,
} from '../lib/favorites'
import type { HistoryItem } from '../types/history'

let listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

function getSnapshot() {
  return listFavorites()
}

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, () => [])

  const toggle = useCallback((item: HistoryItem) => {
    toggleFavorite(item)
    emit()
  }, [])

  const remove = useCallback((id: string) => {
    removeFavorite(id)
    emit()
  }, [])

  const has = useCallback((id: string) => isFavorite(id), [favorites])

  return { favorites, toggle, remove, has }
}
