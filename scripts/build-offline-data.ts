/**
 * Build-time offline data pack.
 * Only includes sourced public encyclopedia facts. Do not invent events —
 * years/dates without a curated entry simply yield empty offline results.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.resolve(__dirname, '../public/offline')

type YearEntry = {
  year: number
  title: string
  summary?: string
  sourceUrl?: string
  category?: 'culture' | 'science' | 'events' | 'press'
}

type ExactEntry = {
  date: string
  title: string
  summary?: string
  category?: 'events' | 'births' | 'deaths' | 'culture' | 'science'
  sourceUrl?: string
}

/** Curated, sourced year context — sparse on purpose, attributable. */
const yearContext: YearEntry[] = [
  {
    year: 1969,
    title: 'Apollo 11 lands on the Moon',
    summary:
      'Neil Armstrong and Buzz Aldrin became the first humans to walk on the Moon (July 1969).',
    sourceUrl: 'https://en.wikipedia.org/wiki/Apollo_11',
    category: 'science',
  },
  {
    year: 1975,
    title: 'Vietnam War ends',
    summary:
      'The fall of Saigon in April 1975 marked the end of the Vietnam War and reunification under the Socialist Republic of Vietnam.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Fall_of_Saigon',
    category: 'events',
  },
  {
    year: 1979,
    title: 'Iranian Revolution consolidates',
    summary:
      'Following the 1979 Iranian Revolution, Iran became an Islamic republic under Ayatollah Ruhollah Khomeini.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Iranian_Revolution',
    category: 'events',
  },
  {
    year: 1980,
    title: 'Mount St. Helens erupts',
    summary:
      'Mount St. Helens in Washington erupted on May 18, 1980, killing 57 people in one of the most significant volcanic events in U.S. history.',
    sourceUrl: 'https://en.wikipedia.org/wiki/1980_eruption_of_Mount_St._Helens',
    category: 'science',
  },
  {
    year: 1980,
    title: 'CNN launches',
    summary:
      'Cable News Network (CNN), the first 24-hour television news channel, launched on June 1, 1980.',
    sourceUrl: 'https://en.wikipedia.org/wiki/CNN',
    category: 'culture',
  },
  {
    year: 1980,
    title: 'Pac-Man released in Japan',
    summary:
      "Namco's Pac-Man was released in Japan on May 22, 1980, becoming one of the highest-earning arcade games of all time.",
    sourceUrl: 'https://en.wikipedia.org/wiki/Pac-Man',
    category: 'culture',
  },
  {
    year: 1980,
    title: 'Solidarity founded in Poland',
    summary:
      'Solidarity (Solidarność), an independent trade union in the communist bloc, was founded in Gdańsk in 1980.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Solidarity_(Polish_trade_union)',
    category: 'events',
  },
  {
    year: 1980,
    title: 'Ronald Reagan elected U.S. president',
    summary:
      'In the November 1980 United States presidential election, Ronald Reagan defeated incumbent Jimmy Carter.',
    sourceUrl: 'https://en.wikipedia.org/wiki/1980_United_States_presidential_election',
    category: 'events',
  },
  {
    year: 1981,
    title: 'IBM Personal Computer introduced',
    summary:
      'IBM announced the IBM Personal Computer in August 1981, accelerating personal computing in homes and offices.',
    sourceUrl: 'https://en.wikipedia.org/wiki/IBM_Personal_Computer',
    category: 'science',
  },
  {
    year: 1986,
    title: 'Chernobyl disaster',
    summary:
      'A reactor accident at the Chernobyl Nuclear Power Plant in April 1986 became the worst nuclear disaster in history.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Chernobyl_disaster',
    category: 'science',
  },
  {
    year: 1989,
    title: 'Fall of the Berlin Wall',
    summary:
      'The Berlin Wall opened in November 1989, a defining moment in the end of the Cold War in Europe.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Berlin_Wall',
    category: 'events',
  },
  {
    year: 1991,
    title: 'World Wide Web goes public',
    summary:
      'CERN made the World Wide Web project publicly available in 1991, accelerating the modern internet.',
    sourceUrl: 'https://en.wikipedia.org/wiki/World_Wide_Web',
    category: 'science',
  },
  {
    year: 2001,
    title: 'Wikipedia launches',
    summary: 'Wikipedia, a free collaborative encyclopedia, launched in January 2001.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Wikipedia',
    category: 'culture',
  },
  {
    year: 2007,
    title: 'First iPhone announced',
    summary:
      'Apple announced the iPhone in January 2007, accelerating the smartphone era.',
    sourceUrl: 'https://en.wikipedia.org/wiki/IPhone_(1st_generation)',
    category: 'science',
  },
  {
    year: 2020,
    title: 'COVID-19 declared a pandemic',
    summary:
      'The World Health Organization characterized COVID-19 as a pandemic in March 2020.',
    sourceUrl: 'https://en.wikipedia.org/wiki/COVID-19_pandemic',
    category: 'events',
  },
]

/**
 * Sparse exact-date backup for thin live feeds (e.g. 1980-04-09).
 * Sourced from English Wikipedia April 1980 chronicle — not invented.
 */
const exactDates: ExactEntry[] = [
  {
    date: '1980-04-09',
    title: 'Soyuz 35 launched to Salyut 6',
    summary:
      'Soviet cosmonauts Leonid Popov and Valery Ryumin launched aboard Soyuz 35 and docked with the unoccupied Salyut 6 space station.',
    category: 'science',
    sourceUrl: 'https://en.wikipedia.org/wiki/Soyuz_35',
  },
  {
    date: '1980-04-09',
    title: 'Eniwetok Atoll resettlement began',
    summary:
      'About 450 former residents began returning to Eniwetok Atoll in the Marshall Islands after decades of displacement for U.S. nuclear testing and a cleanup effort.',
    category: 'events',
    sourceUrl: 'https://en.wikipedia.org/wiki/Enewetak_Atoll',
  },
  {
    date: '1980-04-09',
    title: 'USA Network name adopted',
    summary:
      'The Madison Square Garden Sports Network was renamed the USA Network on April 9, 1980.',
    category: 'culture',
    sourceUrl: 'https://en.wikipedia.org/wiki/USA_Network',
  },
  {
    date: '1980-04-09',
    title: 'Gordie Howe scored his final NHL goal',
    summary:
      'Gordie Howe scored his final National Hockey League career goal on April 9, 1980, for the Hartford Whalers.',
    category: 'events',
    sourceUrl: 'https://en.wikipedia.org/wiki/Gordie_Howe',
  },
  {
    date: '1980-04-09',
    title: 'Muhammad Baqir al-Sadr executed',
    summary:
      'Iraqi cleric and philosopher Muhammad Baqir al-Sadr and his sister were executed by the regime of Saddam Hussein (April 9, 1980).',
    category: 'deaths',
    sourceUrl: 'https://en.wikipedia.org/wiki/Muhammad_Baqir_al-Sadr',
  },
]

async function main() {
  await mkdir(outDir, { recursive: true })
  const pack = {
    version: 2,
    generatedAt: new Date().toISOString(),
    note:
      'Year-level context plus sparse exact-date backups. Not anniversary fillers. Empty when absent.',
    yearContext,
    exactDates,
  }
  const outFile = path.join(outDir, 'year-context.json')
  await writeFile(outFile, JSON.stringify(pack, null, 2) + '\n', 'utf8')
  console.log(
    `Wrote ${outFile} (${yearContext.length} year entries, ${exactDates.length} exact-date entries)`,
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
