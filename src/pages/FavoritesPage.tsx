import { Link } from 'react-router-dom'
import { EmptyState } from '../components/newspaper/EmptyState'
import { EventItem } from '../components/newspaper/EventItem'
import { Seo } from '../components/seo/Seo'
import { useFavorites } from '../hooks/useFavorites'
import { t } from '../i18n'

export function FavoritesPage() {
  const m = t()
  const { favorites, toggle, has } = useFavorites()

  return (
    <>
      <Seo title={`${m.favorites.title} — ${m.brand}`} path="/favorites" />
      <div className="page-narrow favorites-page">
        <h1>{m.favorites.title}</h1>
        <p>
          <Link to="/">{m.nav.home}</Link>
        </p>
        {favorites.length === 0 ? (
          <EmptyState message={m.favorites.empty} />
        ) : (
          <div className="paper-section__list">
            {favorites.map((item) => (
              <EventItem
                key={item.id}
                item={item}
                favorited={has(item.id)}
                onToggleFavorite={toggle}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
