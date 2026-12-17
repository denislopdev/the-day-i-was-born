import { en, type Messages } from './en'

const catalogs: Record<string, Messages> = {
  en,
}

let activeLocale = 'en'

export function setLocale(locale: string): void {
  if (catalogs[locale]) {
    activeLocale = locale
  }
}

export function getLocale(): string {
  return activeLocale
}

export function t(): Messages {
  return catalogs[activeLocale] ?? en
}

/** Register additional locales without rewriting call sites. */
export function registerLocale(locale: string, messages: Messages): void {
  catalogs[locale] = messages
}

export type { Messages }
