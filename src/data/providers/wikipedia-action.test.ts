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

  it('keeps reading events across h3 era subsections', async () => {
    const html = `
      <h2 id="Events">Events</h2>
      <h3>Pre-1600</h3>
      <ul><li>42 BC – The Roman Senate deifies Julius Caesar after his death.</li></ul>
      <h3>1901–present</h3>
      <ul><li><a href="/wiki/2000">2000</a> &#8211; Millennium celebrations take place around the world.</li></ul>
      <h2 id="Births">Births</h2>
      <ul><li>short</li></ul>
    `
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ parse: { title: 'January_1', text: { '*': html } } }),
      })),
    )
    const result = await wikipediaActionProvider.fetchForDate(new Date(2000, 0, 1))
    const exact = result.items.find((i) => i.year === 2000)
    expect(exact?.precision).toBe('exact-date')
    expect(exact?.title).toMatch(/Millennium/)
  })
})
