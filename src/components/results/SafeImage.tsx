import { useState } from 'react'

type Props = {
  src: string
  alt: string
  className?: string
}

export function SafeImage({ src, alt, className }: Props) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  )
}
