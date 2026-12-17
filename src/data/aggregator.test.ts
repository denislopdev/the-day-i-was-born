import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cacheClear } from '../lib/cache'
import type { HistoryProvider } from './providers/types'
import { fetchHistoryForDate, itemsByCategory } from './aggregator'

describe('fetchHistoryForDate', () => {
  beforeEach(() => {
    cacheClear()
  })

  it('merges providers, dedupes, and caches', async () => {
    const providerA: HistoryProvider = {
      id: 'a',
      fetchForDate: async () => ({
        provider: 'a',
        items: [
          {
            id: '1',
            title: 'Same event',
            year: 1990,
            precision: 'anniversary',
            category: 'events',
            source: 'A',
          },
        ],
      }),
    }
    const providerB: HistoryProvider = {
      id: 'b',
      fetchForDate: async () => ({
        provider: 'b',
        items: [
          {
            id: '2',
            title: 'Same event',
            year: 1990,
            precision: 'anniversary',
            category: 'events',
            source: 'B',
          },
          {
            id: '3',
            title: 'Other',
            year: 1980,
            precision: 'year',
            category: 'culture',
            source: 'B',
          },
        ],
      }),
    }

    const date = new Date(1990, 6, 4)
    const first = await fetchHistoryForDate(date, {
      skipCache: true,
      providers: [providerA, providerB],
    })
    expect(first.items).toHaveLength(2)
    expect(first.providers).toEqual(['a', 'b'])

    const spy = vi.fn(providerA.fetchForDate)
    providerA.fetchForDate = spy
    const second = await fetchHistoryForDate(date, { providers: [providerA, providerB] })
    expect(second.items).toHaveLength(2)
    expect(spy).not.toHaveBeenCalled()

    const byCat = itemsByCategory(first)
    expect(byCat.events).toHaveLength(1)
    expect(byCat.culture).toHaveLength(1)
  })
})
