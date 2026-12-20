import { useCallback, useEffect, useMemo, useState } from 'react'
import type { BirthPlace } from '../hooks/useBirthPlace'
import { useEnrichedItems } from '../hooks/useEnrichedItems'
import { useFavorites } from '../hooks/useFavorites'
import { useHistoryForDate } from '../hooks/useHistoryForDate'
import { fetchBillboardForDate, type ChartHit } from '../data/providers/charts'
import { fetchFilmsForDate, type FilmHit } from '../data/providers/films'
import { fetchHistoricalWeather, type HistoricalWeather } from '../data/providers/weather'
import { t } from '../i18n'
import { computeAge } from '../lib/age'
import { formatDisplayDate, formatLongDate, toIsoDate } from '../lib/dates'
import {
  filterExactDateItems,
  isOtherYearAnniversaryBirth,
  isSameYearContext,
  selectedDayFromDate,
} from '../lib/historyFilter'
import { moonPhaseForDate } from '../lib/moon'
import { pickHighlight, rankByBirthplace, type RankedItem } from '../lib/rank'
import type { HistoryItem } from '../types/history'
import { MoonMark } from '../components/results/MoonMark'
import { ReadMore } from '../components/results/ReadMore'
import { ShareSheet } from '../components/results/ShareSheet'
import { StoryEvent, type StoryLayout } from '../components/results/StoryEvent'
import { TimeTravel } from '../components/results/TimeTravel'
import { Seo } from '../components/seo/Seo'

type Props = {
  date: Date
  place: BirthPlace | null
  playTravel: boolean
  onTravelDone: () => void
  onChangeDate: () => void
  onSurprise: () => void
  openEventId?: string | null
}

function placeLabel(place: BirthPlace): string {
  if (place.city && place.country) {
    const region = place.region && place.region !== place.city ? `, ${place.region}` : ''
    return `${place.city}${region}, ${place.country}`
  }
  return place.label
}

function layoutFor(index: number, hasPhoto: boolean, person = false): StoryLayout {
  if (person) return hasPhoto ? (index % 2 === 0 ? 'split' : 'split-reverse') : 'person'
  if (!hasPhoto) return 'text'
  if (index % 3 === 0) return 'photo'
  return index % 2 === 0 ? 'split' : 'split-reverse'
}

export function StoryPage({
  date,
  place,
  playTravel,
  onTravelDone,
  onChangeDate,
  onSurprise,
  openEventId,
}: Props) {
  const m = t()
  const iso = toIsoDate(date)
  const selected = useMemo(() => selectedDayFromDate(date), [date])
  const { bundle, loading, error, reload } = useHistoryForDate(date)
  const { toggle, has } = useFavorites()
  const [travel, setTravel] = useState(playTravel)
  const [reading, setReading] = useState<HistoryItem | null>(null)
  const [sharing, setSharing] = useState<{ eventId?: string; facts: string[]; photo?: string } | null>(
    null,
  )
  const [weather, setWeather] = useState<HistoricalWeather | null>(null)
  const [chart, setChart] = useState<ChartHit | null>(null)
  const [films, setFilms] = useState<FilmHit[]>([])
  const [showOtherBirths, setShowOtherBirths] = useState(false)

  useEffect(() => {
    setTravel(playTravel)
  }, [playTravel, iso])

  useEffect(() => {
    let cancelled = false
    setWeather(null)
    setChart(null)
    setFilms([])
    if (place) {
      void fetchHistoricalWeather(date, place.lat, place.lng).then((w) => {
        if (!cancelled) setWeather(w)
      })
    }
    void fetchBillboardForDate(date).then((c) => {
      if (!cancelled) setChart(c)
    })
    void fetchFilmsForDate(date).then((f) => {
      if (!cancelled) setFilms(f)
    })
    return () => {
      cancelled = true
    }
  }, [date, place])

  const exact = useMemo(() => {
    if (!bundle) return []
    return filterExactDateItems(bundle.items, selected)
  }, [bundle, selected])

  const enriched = useEnrichedItems(exact)

  const ranked = useMemo(
    () =>
      rankByBirthplace(
        enriched.filter((i) => i.category !== 'births'),
        place
          ? { lat: place.lat, lng: place.lng, city: place.city, country: place.country }
          : null,
      ),
    [enriched, place],
  )

  const births = useMemo(
    () =>
      enriched.filter(
        (i) =>
          i.category === 'births' &&
          i.year === selected.year &&
          (i.month == null || i.month === selected.month) &&
          (i.day == null || i.day === selected.day),
      ),
    [enriched, selected],
  )

  const near = ranked.filter((i) =>
    i.proximity === 'city' || i.proximity === 'near' || i.proximity === 'regional',
  )
  const world = ranked.filter((i) => !near.includes(i))
  const highlight = pickHighlight(ranked)
  const yearLife = (bundle?.items ?? []).filter((i) => isSameYearContext(i, selected.year))
  const otherBirths = (bundle?.items ?? []).filter((i) =>
    isOtherYearAnniversaryBirth(i, selected),
  )
  const finishTravel = useCallback(() => {
    setTravel(false)
    onTravelDone()
  }, [onTravelDone])

  const moon = moonPhaseForDate(date)
  const age = computeAge(date)
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' })
  const display = formatDisplayDate(date)
  const longDate = formatLongDate(date)

  useEffect(() => {
    if (!openEventId || !enriched.length) return
    const found = enriched.find((i) => i.id === openEventId) ?? bundle?.items.find((i) => i.id === openEventId)
    if (found) setReading(found)
  }, [openEventId, enriched, bundle])

  const openShare = (item?: RankedItem | HistoryItem) => {
    setSharing({
      eventId: item?.id,
      facts: item ? [item.title] : ranked.slice(0, 3).map((i) => i.title),
      photo: item?.media?.url ?? highlight?.media?.url,
    })
  }

  if (travel) {
    return (
      <TimeTravel
        birth={date}
        onDone={finishTravel}
      />
    )
  }

  const featured = highlight
    ? ranked.find((i) => i.id === highlight.id) ?? { ...highlight, proximity: 'unknown' as const }
    : null

  return (
    <>
      <Seo title={m.seo.dayTitle.replace('{date}', display)} path={`/?date=${iso}`} />
      <article className="story">
        <header className="story__intro">
          <p className="story__weekday">{weekday}</p>
          <h1>{longDate}</h1>
          {place ? <p className="story__place">{placeLabel(place)}</p> : null}
          <p className="story__began">{m.storyBegan}</p>
          <button type="button" className="story__change" onClick={onChangeDate}>
            {m.ctaChangeDate}
          </button>
        </header>

        {featured ? (
          <StoryEvent
            item={featured}
            layout="featured"
            favorited={has(featured.id)}
            onRead={() => setReading(featured)}
            onShare={() => openShare(featured)}
            onSave={() => toggle(featured)}
          />
        ) : null}

        {loading && !exact.length ? <p className="muted story__status">{m.loading}</p> : null}
        {error && !exact.length ? (
          <p className="story__status" role="alert">
            {m.emptyDay}{' '}
            <button type="button" className="text-link" onClick={() => void reload()}>
              {m.retry}
            </button>
          </p>
        ) : null}
        {!loading && bundle && !ranked.length ? (
          <p className="story__status">{m.emptyDay}</p>
        ) : null}

        {place && near.filter((i) => i.id !== highlight?.id).length ? (
          <section className="story__section">
            <h2>{m.nearTitle}</h2>
            {near
              .filter((i) => i.id !== highlight?.id)
              .map((item, index) => (
                <StoryEvent
                  key={item.id}
                  item={item}
                  layout={layoutFor(index, Boolean(item.media?.url))}
                  favorited={has(item.id)}
                  onRead={() => setReading(item)}
                  onShare={() => openShare(item)}
                  onSave={() => toggle(item)}
                />
              ))}
          </section>
        ) : null}

        {world.filter((i) => i.id !== highlight?.id).length ? (
          <section className="story__section">
            <h2>{m.worldTitle}</h2>
            {world
              .filter((i) => i.id !== highlight?.id)
              .map((item, index) => (
                <StoryEvent
                  key={item.id}
                  item={item}
                  layout={layoutFor(index, Boolean(item.media?.url))}
                  favorited={has(item.id)}
                  onRead={() => setReading(item)}
                  onShare={() => openShare(item)}
                  onSave={() => toggle(item)}
                />
              ))}
          </section>
        ) : null}

        {births.length ? (
          <section className="story__section">
            <h2>{m.bornTitle}</h2>
            {births.map((item, index) => (
              <StoryEvent
                key={item.id}
                item={{ ...item, proximity: 'unknown' }}
                layout={layoutFor(index, Boolean(item.media?.url), true)}
                favorited={has(item.id)}
                onRead={() => setReading(item)}
                onShare={() => openShare(item)}
                onSave={() => toggle(item)}
              />
            ))}
          </section>
        ) : null}

        {weather ? (
          <section className="story__section story__quiet">
            <h2>{m.weatherTitle}</h2>
            <p>
              {weather.conditions}. High {Math.round(weather.tempMaxC)}°C, low{' '}
              {Math.round(weather.tempMinC)}°C
              {weather.precipitationMm > 0
                ? `, precipitation ${weather.precipitationMm.toFixed(1)} mm`
                : ''}
              .
            </p>
            <p className="muted">{m.weatherReconstructed}</p>
            <p className="credit">
              <a href={weather.sourceUrl} target="_blank" rel="noopener noreferrer">
                {weather.sourceName}
              </a>
            </p>
          </section>
        ) : null}

        {chart ? (
          <section className="story__section story__quiet">
            <h2>{m.musicTitle}</h2>
            <p>
              <strong>{chart.title}</strong> — {chart.artist}
            </p>
            <p className="muted">
              {chart.chartName}, {chart.chartCountry}. {chart.weekLabel}.
            </p>
            <p className="story-event__actions">
              <a href={chart.sourceUrl} target="_blank" rel="noopener noreferrer">
                {m.source}
              </a>
              {chart.listenUrl ? (
                <a href={chart.listenUrl} target="_blank" rel="noopener noreferrer">
                  Listen
                </a>
              ) : null}
            </p>
          </section>
        ) : null}

        {films.length ? (
          <section className="story__section story__quiet">
            <h2>{m.moviesTitle}</h2>
            <p className="muted">{m.moviesLead}</p>
            <div className="story-people">
              {films.map((film) => (
                <p key={film.sourceUrl + film.title}>
                  <a href={film.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {film.title}
                  </a>
                  {film.country ? ` · ${film.country}` : ''}
                  {` · ${film.releaseDate}`}
                </p>
              ))}
            </div>
          </section>
        ) : null}

        {yearLife.length ? (
          <section className="story__section story__quiet">
            <h2>
              {m.lifeTitle} · Life in {selected.year}
            </h2>
            <p className="muted">Year-level facts for {selected.year}, not claimed as events of this day.</p>
            {yearLife.slice(0, 6).map((item) => (
              <div key={item.id} className="life-item">
                <h3>{item.title}</h3>
                {item.summary ? <p>{item.summary}</p> : null}
                {item.sourceUrl ? (
                  <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                    {m.source}
                  </a>
                ) : null}
              </div>
            ))}
          </section>
        ) : null}

        <section className="story__section story__quiet">
          <h2>{m.moonTitle}</h2>
          <div className="moon-row">
            <MoonMark phase={moon} />
            <p>{moon.name}</p>
          </div>
        </section>

        <section className="story__section story__quiet">
          <h2>{m.numbersTitle}</h2>
          <p>
            {weekday}. {age.totalDays.toLocaleString()} days, {age.totalWeeks.toLocaleString()} weeks,{' '}
            {age.totalMonthsApprox.toLocaleString()} months.
          </p>
          <p>
            {age.daysUntilNextBirthday === 0
              ? 'Today is the anniversary of this date.'
              : `${age.daysUntilNextBirthday} days until the next anniversary.`}
          </p>
          {age.nextMilestoneBirthday ? (
            <p>
              Next milestone birthday: {age.nextMilestoneBirthday}
              {age.yearsUntilMilestone != null ? ` (${age.yearsUntilMilestone} years)` : ''}.
            </p>
          ) : null}
        </section>

        {otherBirths.length ? (
          <section className="story__section story__quiet">
            <h2>{m.otherYearBirthsTitle}</h2>
            <p className="muted">{m.otherYearBirthsLead}</p>
            <button
              type="button"
              className="text-link"
              onClick={() => setShowOtherBirths((v) => !v)}
            >
              {showOtherBirths ? 'Hide' : 'Show'}
            </button>
            {showOtherBirths
              ? otherBirths.slice(0, 12).map((item) => (
                  <article key={item.id} className="story-event story-event--person">
                    <div className="story-event__body">
                      <h3>{item.title.split(',')[0]}</h3>
                      <p className="story-event__lede">
                        {item.title}
                        {item.year ? ` · ${item.year}` : ''}
                      </p>
                    </div>
                  </article>
                ))
              : null}
          </section>
        ) : null}

        <footer className="story__end">
          <button type="button" className="text-link" onClick={onChangeDate}>
            {m.exploreAnother}
          </button>
          <button type="button" className="text-link" onClick={onSurprise}>
            {m.surprise}
          </button>
          <button type="button" className="text-link" onClick={() => openShare()}>
            {m.createPoster}
          </button>
        </footer>
      </article>

      {reading ? <ReadMore item={reading} onClose={() => setReading(null)} /> : null}
      {sharing ? (
        <ShareSheet
          iso={iso}
          dateLabel={display}
          weekday={weekday}
          facts={sharing.facts}
          eventId={sharing.eventId}
          photoUrl={sharing.photo}
          onClose={() => setSharing(null)}
        />
      ) : null}
    </>
  )
}
