import { useNavigate } from 'react-router-dom'
import { Hero } from '../components/home/Hero'
import { Seo } from '../components/seo/Seo'
import { useBirthDate } from '../hooks/useBirthDate'
import { t } from '../i18n'

export function HomePage() {
  const m = t()
  const navigate = useNavigate()
  const { iso, error, setDate } = useBirthDate()

  return (
    <>
      <Seo title={m.seo.homeTitle} path="/" />
      <Hero
        value={iso}
        error={error}
        onChange={(v) => setDate(v)}
        onSubmit={() => {
          if (setDate(iso)) navigate(`/day/${iso}`)
        }}
      />
    </>
  )
}
