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
    'No confirmed facts were found for this exact calendar date from available sources. Same-year context may still appear below when verified. Turn on “Include same day in other years” for anniversary items from other years.',
  emptyExactEvents:
    'No confirmed world-event headlines for this exact date yet — that can happen for quieter days. Births, deaths, and labeled same-year context below are still from verified sources for your year.',
  yearContextTitle: 'Same-year context',
  yearContextLead:
    'Verified events from your birth year (or the same month) with precision labels. These are not claimed as happening on your exact calendar day.',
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
    'By default we show facts for your selected year only: exact calendar-day matches first, then clearly labeled same-year or same-month context when the exact day is thin. Anniversary items from other years stay hidden unless you opt in below.',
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
    sources:
      'History from Wikimedia, Wikipedia, Wikidata, Library of Congress, and offline curated packs when available.',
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
