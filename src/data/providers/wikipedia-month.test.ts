import { describe, expect, it } from 'vitest'
import { extractDaySectionHtml } from './wikipedia-month'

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
})
