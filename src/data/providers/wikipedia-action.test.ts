import { afterEach, describe, expect, it, vi } from 'vitest'
import { wikipediaActionProvider } from './wikipedia-action'

describe('wikipediaActionProvider', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('labels same-year Events as exact-date and other years as anniversary', async () => {
    const html = `
      <h2><span>Events</span></h2>
      <ul>
        <li>1969 – Humans walked on the Moon for the first time.</li>
        <li>2000 – A same-year event on this calendar day.</li>
        <li>1991 – The World Wide Web became publicly available.</li>
      </ul>
      <h2><span>Births</span></h2>
      <ul><li>short</li></ul>
    `
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ parse: { title: 'July_20', text: { '*': html } } }),
      })),
    )

    const result = await wikipediaActionProvider.fetchForDate(new Date(2000, 6, 20))
    expect(result.items.length).toBeGreaterThanOrEqual(3)
    expect(result.items[0].precision).toBe('anniversary')
    expect(result.items[0].year).toBe(1969)
    expect(result.items[1].precision).toBe('exact-date')
    expect(result.items[1].year).toBe(2000)
    expect(result.items[2].precision).toBe('anniversary')
  })
})
