import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FavoritesSheet } from '../components/results/FavoritesSheet'
import { TopActions } from '../components/chrome/TopActions'
import { HomeView } from '../components/home/HomeView'
import { useBirthPlace } from '../hooks/useBirthPlace'
import { useFavorites } from '../hooks/useFavorites'
import { useThemeContext } from '../hooks/ThemeContext'
import { parseBirthDate } from '../lib/dates'
import { pickSurpriseDate } from '../lib/surprise'
import type { HistoryItem } from '../types/history'
import { StoryPage } from './StoryPage'

export function Experience() {
  const { theme, toggle } = useThemeContext()
  const [params, setParams] = useSearchParams()
  const birthPlace = useBirthPlace()
  const { favorites, remove } = useFavorites()
  const iso = params.get('date')
  const eventId = params.get('event')
  const date = iso ? parseBirthDate(iso) : null
  const [playTravel, setPlayTravel] = useState(false)
  const [favoritesOpen, setFavoritesOpen] = useState(false)
  const [fading, setFading] = useState(false)

  useEffect(() => {
    document.body.classList.toggle('is-home', !date)
    document.body.classList.toggle('is-story', Boolean(date))
  }, [date])

  const goHome = useCallback(() => {
    setParams({})
    setPlayTravel(false)
    setFading(false)
  }, [setParams])

  const openDate = useCallback(
    (nextIso: string, travel: boolean) => {
      setFading(true)
      setPlayTravel(travel)
      window.setTimeout(() => {
        setParams({ date: nextIso })
        setFading(false)
      }, travel ? 280 : 0)
    },
    [setParams],
  )

  const resolvePlaceThen = async (nextIso: string, travel: boolean) => {
    const q = birthPlace.query.trim()
    if (q && (!birthPlace.place || birthPlace.place.query !== q)) {
      const resolved = await birthPlace.resolveQuery(q)
      if (!resolved) return
    }
    if (!q) birthPlace.clear()
    openDate(nextIso, travel)
  }

  const storyDate = useMemo(() => date, [date])
  const endTravel = useCallback(() => setPlayTravel(false), [])

  return (
    <div className="app">
      <TopActions
        theme={theme}
        onToggleTheme={toggle}
        onOpenFavorites={() => setFavoritesOpen(true)}
      />

      {!storyDate ? (
        <HomeView
          placeQuery={birthPlace.query}
          onPlaceQuery={birthPlace.setQuery}
          onPlaceSelect={(place) => birthPlace.setPlace(place)}
          fading={fading}
          placeError={birthPlace.error}
          onSubmit={(next) => void resolvePlaceThen(next, true)}
          onSurprise={() => void resolvePlaceThen(pickSurpriseDate(), true)}
        />
      ) : (
        <StoryPage
          date={storyDate}
          place={birthPlace.place}
          playTravel={playTravel}
          onTravelDone={endTravel}
          onChangeDate={goHome}
          onSurprise={() => openDate(pickSurpriseDate(iso ?? undefined), true)}
          openEventId={eventId}
        />
      )}

      {favoritesOpen ? (
        <FavoritesSheet
          items={favorites}
          onClose={() => setFavoritesOpen(false)}
          onRemove={remove}
          onOpen={(item: HistoryItem) => {
            setFavoritesOpen(false)
            if (item.year && item.month && item.day) {
              const guess = `${item.year}-${String(item.month).padStart(2, '0')}-${String(item.day).padStart(2, '0')}`
              setParams({ date: guess, event: item.id })
            }
          }}
        />
      ) : null}
    </div>
  )
}
