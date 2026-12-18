/**
 * Best-effort place hints from history titles.
 * Returns null when no honest guess is available — never invents a place.
 */

const IN_AT =
  /(?:\bin|\bat|\bnear|\boutside|\bfrom)\s+([A-Z][A-Za-zÀ-ÖØ-öø-ÿ''.-]+(?:\s+[A-Z][A-Za-zÀ-ÖØ-öø-ÿ''.-]+){0,3})/g

/** Demonym / nationality → geocode query (country or capital centroid). */
const DEMONYMS: Array<{ pattern: RegExp; query: string }> = [
  { pattern: /\bIraqi\b/i, query: 'Baghdad, Iraq' },
  { pattern: /\bEnglish\b|\bBritish\b/i, query: 'United Kingdom' },
  { pattern: /\bScottish\b/i, query: 'Scotland, United Kingdom' },
  { pattern: /\bWelsh\b/i, query: 'Wales, United Kingdom' },
  { pattern: /\bIrish\b/i, query: 'Ireland' },
  { pattern: /\bAmerican\b|\bU\.?S\.?\b/i, query: 'United States' },
  { pattern: /\bCanadian\b/i, query: 'Canada' },
  { pattern: /\bArgentinian\b|\bArgentine\b/i, query: 'Argentina' },
  { pattern: /\bFrench\b/i, query: 'France' },
  { pattern: /\bGerman\b/i, query: 'Germany' },
  { pattern: /\bItalian\b/i, query: 'Italy' },
  { pattern: /\bSpanish\b/i, query: 'Spain' },
  { pattern: /\bSoviet\b|\bRussian\b/i, query: 'Moscow' },
  { pattern: /\bChinese\b/i, query: 'Beijing, China' },
  { pattern: /\bJapanese\b/i, query: 'Tokyo, Japan' },
  { pattern: /\bAustralian\b/i, query: 'Australia' },
  { pattern: /\bBrazilian\b/i, query: 'Brazil' },
  { pattern: /\bMexican\b/i, query: 'Mexico City' },
  { pattern: /\bIndian\b/i, query: 'India' },
  { pattern: /\bEgyptian\b/i, query: 'Cairo, Egypt' },
  { pattern: /\bSwedish\b/i, query: 'Stockholm, Sweden' },
  { pattern: /\bAustrian\b/i, query: 'Vienna, Austria' },
  { pattern: /\bPolish\b/i, query: 'Poland' },
  { pattern: /\bDutch\b/i, query: 'Netherlands' },
  { pattern: /\bKorean\b/i, query: 'Seoul, South Korea' },
  { pattern: /\bVietnamese\b/i, query: 'Hanoi, Vietnam' },
  { pattern: /\bIsraeli\b/i, query: 'Jerusalem' },
  { pattern: /\bPalestinian\b/i, query: 'Palestine' },
  { pattern: /\bSouth African\b/i, query: 'Cape Town, South Africa' },
]

const WELL_KNOWN: Array<{ pattern: RegExp; query: string }> = [
  { pattern: /\bNew York\b/i, query: 'New York City' },
  { pattern: /\bLos Angeles\b/i, query: 'Los Angeles' },
  { pattern: /\bSan Francisco\b/i, query: 'San Francisco' },
  { pattern: /\bWashington,? D\.?C\.?\b/i, query: 'Washington, D.C.' },
  { pattern: /\bUnited Kingdom\b|\bBritain\b|\bEngland\b/i, query: 'United Kingdom' },
  { pattern: /\bSoviet Union\b|\bUSSR\b/i, query: 'Moscow' },
  { pattern: /\bParis\b/i, query: 'Paris, France' },
  { pattern: /\bLondon\b/i, query: 'London, United Kingdom' },
  { pattern: /\bBerlin\b/i, query: 'Berlin, Germany' },
  { pattern: /\bTokyo\b/i, query: 'Tokyo, Japan' },
  { pattern: /\bBeijing\b|\bPeking\b/i, query: 'Beijing, China' },
  { pattern: /\bMoscow\b/i, query: 'Moscow, Russia' },
  { pattern: /\bRome\b/i, query: 'Rome, Italy' },
  { pattern: /\bCairo\b/i, query: 'Cairo, Egypt' },
  { pattern: /\bSydney\b/i, query: 'Sydney, Australia' },
  { pattern: /\bToronto\b/i, query: 'Toronto, Canada' },
  { pattern: /\bMontreal\b|\bMontréal\b/i, query: 'Montreal, Canada' },
  { pattern: /\bVancouver\b/i, query: 'Vancouver, Canada' },
  { pattern: /\bChicago\b/i, query: 'Chicago' },
  { pattern: /\bBoston\b/i, query: 'Boston' },
  { pattern: /\bVienna\b/i, query: 'Vienna, Austria' },
  { pattern: /\bMadrid\b/i, query: 'Madrid, Spain' },
  { pattern: /\bStockholm\b/i, query: 'Stockholm, Sweden' },
  { pattern: /\bJerusalem\b/i, query: 'Jerusalem' },
  { pattern: /\bBaghdad\b/i, query: 'Baghdad, Iraq' },
  { pattern: /\bSaigon\b|\bHo Chi Minh\b/i, query: 'Ho Chi Minh City' },
  { pattern: /\bHanoi\b/i, query: 'Hanoi, Vietnam' },
  { pattern: /\bSeoul\b/i, query: 'Seoul, South Korea' },
  { pattern: /\bCape Town\b/i, query: 'Cape Town, South Africa' },
  { pattern: /\bRio de Janeiro\b/i, query: 'Rio de Janeiro, Brazil' },
  { pattern: /\bMexico City\b/i, query: 'Mexico City' },
  { pattern: /\bEniwetok\b|\bEnewetak\b/i, query: 'Enewetak Atoll' },
  { pattern: /\bSoyuz\b/i, query: 'Baikonur' },
  { pattern: /\bNASA\b|\bKennedy Space\b/i, query: 'Cape Canaveral' },
]

const STOP = new Set([
  'The',
  'A',
  'An',
  'This',
  'That',
  'World',
  'War',
  'United',
  'States',
  'Republic',
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
])

export function guessPlaceQuery(text: string): string | null {
  const trimmed = text.trim()
  if (!trimmed) return null

  for (const { pattern, query } of WELL_KNOWN) {
    if (pattern.test(trimmed)) return query
  }

  IN_AT.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = IN_AT.exec(trimmed))) {
    const candidate = match[1]?.trim()
    if (!candidate) continue
    const first = candidate.split(/\s+/)[0]
    if (STOP.has(first)) continue
    if (candidate.length < 3) continue
    return candidate
  }

  // Births/deaths often use demonyms ("English sailor") — map to country, labeled approx.
  for (const { pattern, query } of DEMONYMS) {
    if (pattern.test(trimmed)) return query
  }

  return null
}
