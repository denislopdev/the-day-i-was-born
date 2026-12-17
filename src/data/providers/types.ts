import type { HistoryItem } from '../../types/history'

export type ProviderResult = {
  provider: string
  items: HistoryItem[]
  error?: string
}

export type HistoryProvider = {
  id: string
  fetchForDate: (date: Date) => Promise<ProviderResult>
}
