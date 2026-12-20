/**
 * Site-wide configuration. Donation URL is intentionally empty until set —
 * never invent a donation destination.
 */
export const siteConfig = {
  title: 'The Day I Was Born',
  slogan: 'What was happening in the world on the day you arrived?',
  subtitle: 'What was happening in the world on the day you arrived?',
  author: 'Denis Lop',
  githubOwner: 'denislopdev',
  githubRepo: 'the-day-i-was-born',
  basePath: '/the-day-i-was-born/',
  canonicalUrl: 'https://denislopdev.github.io/the-day-i-was-born/',
  /** Leave empty to hide the donation link. Set only a real URL you control. */
  donationUrl: '' as string,
  donationLabel: 'Support this project',
  locale: 'en',
  defaultTheme: 'light' as 'light' | 'dark',
  cacheTtlMs: 1000 * 60 * 60 * 24, // 24 hours
  privacyNote:
    'Your birth date stays on this device. We never send it to a server or analytics.',
} as const

export type SiteConfig = typeof siteConfig
