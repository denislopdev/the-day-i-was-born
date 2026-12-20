import { describe, expect, it } from 'vitest'
import {
  extractDaySectionHtml,
  extractYearPageDayHtml,
  firstArticleUrl,
  itemsFromDaySection,
} from './wikipedia-month'

describe('extractDaySectionHtml', () => {
  it('pulls only the matching day section from mw-heading markup', () => {
    const html = `
      <div class="mw-heading mw-heading2"><h2 id="April_8,_1980_(Tuesday)">April 8</h2></div>
      <ul><li>Wrong day content that must not leak</li></ul>
      <div class="mw-heading mw-heading2"><h2 id="April_9,_1980_(Wednesday)">April 9, 1980 (Wednesday)</h2></div>
      <ul><li>Soyuz 35 was launched with Soviet cosmonauts</li><li>Eniwetok Atoll resettlement began</li></ul>
      <div class="mw-heading mw-heading2"><h2 id="April_10,_1980_(Thursday)">April 10</h2></div>
      <ul><li>Next day must not appear</li></ul>
    `
    const section = extractDaySectionHtml(html, 'April', 9, 1980)
    expect(section).toContain('Soyuz 35')
    expect(section).toContain('Eniwetok')
    expect(section).not.toContain('Wrong day')
    expect(section).not.toContain('Next day')
  })

  it('reads only the nested list for a day on a year page', () => {
    const html = `
      <h3 id="January">January</h3>
      <ul>
        <li><a href="/wiki/January_1">January 1</a>
          <ul><li>Millennium celebrations are held around the world.</li></ul>
        </li>
        <li><a href="/wiki/January_2">January 2</a>
          <ul><li>Next day must not appear in the January 1 extract.</li></ul>
        </li>
      </ul>
    `
    const section = extractYearPageDayHtml(html, 'January', 1)
    expect(section).toContain('Millennium celebrations')
    expect(section).not.toContain('Next day')
  })

  it('does not borrow the next date list when a day has no nested events', () => {
    const html = `
      <ul>
        <li><a href="/wiki/February_29">February 29</a></li>
        <li><a href="/wiki/March_10">March 10</a>
          <ul><li>NASDAQ reaches an all-time high.</li></ul>
        </li>
      </ul>
    `
    expect(extractYearPageDayHtml(html, 'February', 29)).toBeNull()
  })

  it('keeps the linked article and folds an unlinked continuation into the previous event', () => {
    const html = `
      <ul>
        <li><a href="/wiki/Apollo_11">Apollo 11</a> landed on the Moon.</li>
        <li>At the time of the landing, the crew was far from Earth.</li>
        <li>Born: <a href="/wiki/Josh_Holloway">Josh Holloway</a>, American TV actor</li>
      </ul>
    `
    expect(firstArticleUrl(html)).toBe('https://en.wikipedia.org/wiki/Apollo_11')
    const items = itemsFromDaySection(html, new Date(1969, 6, 20), 'https://en.wikipedia.org/wiki/July_1969')
    expect(items).toHaveLength(2)
    expect(items[0]?.sourceUrl).toBe('https://en.wikipedia.org/wiki/Apollo_11')
    expect(items[0]?.summary).toMatch(/far from Earth/)
    expect(items[1]?.category).toBe('births')
  })
})
