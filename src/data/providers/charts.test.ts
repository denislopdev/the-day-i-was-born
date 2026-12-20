import { describe, expect, it } from 'vitest'
import { parseBillboardRows, pickChartWeek } from './charts'

describe('billboard parsing', () => {
  it('reads issue dates and keeps the latest week on or before the birthday', () => {
    const html = `
      <table>
        <tr><th>September 6</th><td>"Upside Down"</td><td>Diana Ross</td></tr>
        <tr><th>September 13</th><td>"Upside Down"</td><td>Diana Ross</td></tr>
        <tr><th>September 20</th><td>"Another One Bites the Dust"</td><td>Queen</td></tr>
      </table>
    `
    const rows = parseBillboardRows(html)
    expect(rows.length).toBeGreaterThanOrEqual(2)
    const hit = pickChartWeek(rows, new Date(1980, 8, 15))
    expect(hit?.day).toBe(13)
    expect(hit?.title).toMatch(/Upside Down/)
  })
})
