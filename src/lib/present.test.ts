import { describe, expect, it } from 'vitest'
import type { HistoryItem } from '../types/history'
import { eventHeadline, eventLede, personName, titlesLookRelated } from './present'
import { isLikelyPhotograph, photoCreditLine } from './media'

const wall: HistoryItem = {
  id: 'wall',
  title:
    'Lieutenant General Peter Walls, the white co-commander of the Zimbabwean Army, was fired by Prime Minister Robert Mugabe for disloyalty after an August television interview.',
  precision: 'exact-date',
  category: 'events',
  source: 'test',
  year: 1980,
  month: 9,
  day: 15,
}

const birth: HistoryItem = {
  id: 'birth',
  title: 'Jolin Tsai, Taiwanese pop music singer; in Xinzhuang',
  precision: 'exact-date',
  category: 'births',
  source: 'test',
  year: 1980,
}

describe('present', () => {
  it('shortens a long Wikipedia sentence into a headline and lede', () => {
    expect(eventHeadline(wall).length).toBeLessThan(wall.title.length)
    expect(eventHeadline(wall)).toMatch(/Peter Walls/)
    expect(eventHeadline(wall)).not.toMatch(/…/)
    expect(eventHeadline(wall)).not.toMatch(/Zimbabwean$/)
    expect(eventLede(wall)).toBeTruthy()
  })

  it('presents a birth as a name plus a short description', () => {
    expect(personName(birth)).toBe('Jolin Tsai')
    expect(eventHeadline(birth)).toBe('Jolin Tsai')
    expect(eventLede(birth)).toMatch(/Taiwanese/)
  })

  it('treats two Apollo landing accounts as the same story', () => {
    expect(
      titlesLookRelated(
        'The Apollo 11 Lunar Module Eagle landed on the Sea of Tranquillity, where Neil Armstrong and Buzz Aldrin became the first men to walk on the Moon',
        'As the world watched on live television, Neil A. Armstrong piloted the descent of the Apollo 11 Lunar Module Eagle, and he and Edwin Buzz Aldrin became the first human beings to land on another world.',
      ),
    ).toBe(true)
  })

  it('rejects flags and logos as photographs', () => {
    expect(isLikelyPhotograph('https://upload.wikimedia.org/wikipedia/commons/8/82/Flag_of_Honduras.svg')).toBe(
      false,
    )
    expect(
      isLikelyPhotograph(
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Apollo_program.svg/330px-Apollo_program.svg.png',
      ),
    ).toBe(false)
    expect(isLikelyPhotograph('https://upload.wikimedia.org/wikipedia/commons/a/a1/Aldrin.jpg', 'Buzz Aldrin')).toBe(
      true,
    )
  })

  it('does not label an undated birth portrait with the birth year', () => {
    const line = photoCreditLine(birth, {
      url: 'https://example.com/diehl.jpg',
      caption: 'David Diehl',
      credit: 'Wikimedia Commons / Wikipedia',
    })
    expect(line).toMatch(/Portrait, photograph year unknown/)
    expect(line).not.toMatch(/1980/)
  })
})
