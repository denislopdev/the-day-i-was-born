import { useEffect } from 'react'
import { siteConfig } from '../../config/site'

type SeoProps = {
  title?: string
  description?: string
  path?: string
}

export function Seo({
  title = siteConfig.title,
  description = siteConfig.subtitle,
  path = '',
}: SeoProps) {
  useEffect(() => {
    document.title = title
    const desc = document.querySelector('meta[name="description"]')
    if (desc) desc.setAttribute('content', description)

    const canonical = document.querySelector('link[rel="canonical"]')
    const url = `${siteConfig.canonicalUrl.replace(/\/$/, '')}${path}`
    if (canonical) canonical.setAttribute('href', url)

    const ogTitle = document.querySelector('meta[property="og:title"]')
    if (ogTitle) ogTitle.setAttribute('content', title)
    const ogDesc = document.querySelector('meta[property="og:description"]')
    if (ogDesc) ogDesc.setAttribute('content', description)
  }, [title, description, path])

  return null
}
