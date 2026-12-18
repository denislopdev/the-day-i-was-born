import { describe, expect, it } from 'vitest'
import { guessPlaceQuery } from './placeGuess'

describe('guessPlaceQuery', () => {
  it('finds well-known cities', () => {
    expect(guessPlaceQuery('A treaty is signed in Paris')).toBe('Paris, France')
    expect(guessPlaceQuery('Fire breaks out in New York')).toBe('New York City')
  })

  it('parses in/at phrases', () => {
    expect(guessPlaceQuery('An earthquake strikes in Christchurch')).toBe('Christchurch')
  })

  it('maps demonyms to countries for births/deaths', () => {
    expect(guessPlaceQuery('Sarah Ayton, English sailor')).toBe('United Kingdom')
    expect(guessPlaceQuery('Luciano Galletti, Argentinian footballer')).toBe('Argentina')
  })

  it('returns null when no honest guess exists', () => {
    expect(guessPlaceQuery('Something abstract happens')).toBeNull()
  })
})
