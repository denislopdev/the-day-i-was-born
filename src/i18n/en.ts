export const en = {
  brand: 'The Day I Was Born',
  slogan: 'The world on the day you arrived.',
  subtitle: 'Discover what happened in the world on the day you arrived.',
  ctaExplore: 'Open your edition',
  ctaChangeDate: 'Choose another date',
  dateLabel: 'Your birth date',
  dateHint: 'Stored only on this device. Never tracked.',
  loading: 'Setting the type…',
  errorGeneric: 'Something went wrong while gathering history.',
  emptySection: 'No verified items for this section yet.',
  emptyDay: 'We could not find verified historical items for this date from available sources.',
  emptyExactDay:
    'No confirmed events were found for this exact date. Turn on “Include same day in other years” to see anniversary items from other years.',
  includeOtherYears: 'Include same day in other years',
  includeOtherYearsHelp:
    'Off by default. When on, shows births, deaths, holidays, and events from the same month and day in other years.',
  retry: 'Try again',
  sections: {
    events: 'World events',
    births: 'Born on this day',
    deaths: 'Remembered on this day',
    holidays: 'Observances',
    selected: 'Selected stories',
    press: 'From the press',
    culture: 'Culture & society',
    science: 'Science & discovery',
  },
  precision: {
    'exact-date': 'Exact date',
    anniversary: 'Anniversary (same month & day)',
    week: 'Same week (approx.)',
    month: 'Same month',
    year: 'Year context',
  },
  precisionHelp:
    'By default we show only facts confirmed for your exact calendar date (same year, month, and day) across every section. Anniversary items from other years stay hidden unless you opt in below.',
  timeMachine: {
    title: 'Time machine',
    lead: 'Step year by year from your birth toward today.',
    jump: 'Jump to year',
  },
  age: {
    title: 'Age in numbers',
    years: 'Years',
    months: 'Months beyond',
    days: 'Days beyond',
    totalDays: 'Days lived',
    totalWeeks: 'Weeks lived',
    nextBirthday: 'Next birthday',
    daysUntil: 'Days until next birthday',
  },
  generation: {
    title: 'Generation explorer',
    lead: 'A broad cultural cohort label based on birth year — not a personal judgment.',
    none: 'No standard generation band covers this year in our reference list.',
  },
  share: {
    title: 'Share card',
    lead: 'Create a card to share. Your exact birth date is optional and off by default.',
    includeDate: 'Include full birth date',
    includeYearOnly: 'Include birth year only',
    copy: 'Copy text',
    copied: 'Copied',
    download: 'Download card image',
    privacy: 'Share carefully — once posted elsewhere, we cannot take it back.',
  },
  favorites: {
    title: 'Favorites',
    save: 'Save to favorites',
    saved: 'Saved',
    remove: 'Remove',
    empty: 'No favorites yet. Save stories from an edition.',
    open: 'Open favorites',
  },
  theme: {
    light: 'Light',
    dark: 'Dark',
    toggle: 'Toggle color theme',
  },
  nav: {
    home: 'Home',
    favorites: 'Favorites',
  },
  footer: {
    author: 'By {author}',
    privacy: 'Birth dates stay on your device. No accounts. No tracking of personal dates.',
    sources: 'History from Wikimedia and the Library of Congress when available.',
    donate: 'Support this project',
    donateUnset: 'Donation link not configured.',
  },
  seo: {
    homeTitle: 'The Day I Was Born — The world on the day you arrived',
    dayTitle: 'The world on {date} — The Day I Was Born',
  },
} as const

export type Messages = typeof en
export type MessageKey = keyof Messages
