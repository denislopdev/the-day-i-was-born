/**
 * Build-time offline data pack.
 * Only includes year-level context with cited public encyclopedia summaries.
 * Do not invent facts — years without a curated entry simply yield empty offline results.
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
}

/** Curated, sourced year context — sparse on purpose. */
const yearContext: YearEntry[] = [
  {
    year: 1969,
    title: 'Apollo 11 lands on the Moon',
    summary:
      'Neil Armstrong and Buzz Aldrin became the first humans to walk on the Moon (July 1969).',
    sourceUrl: 'https://en.wikipedia.org/wiki/Apollo_11',
  },
  {
    year: 1989,
    title: 'Fall of the Berlin Wall',
    summary:
      'The Berlin Wall opened in November 1989, a defining moment in the end of the Cold War in Europe.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Berlin_Wall',
  },
  {
    year: 1991,
    title: 'World Wide Web goes public',
    summary:
      'CERN made the World Wide Web project publicly available in 1991, accelerating the modern internet.',
    sourceUrl: 'https://en.wikipedia.org/wiki/World_Wide_Web',
  },
  {
    year: 2001,
    title: 'Wikipedia launches',
    summary: 'Wikipedia, a free collaborative encyclopedia, launched in January 2001.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Wikipedia',
  },
  {
    year: 2007,
    title: 'First iPhone announced',
    summary:
      'Apple announced the iPhone in January 2007, accelerating the smartphone era.',
    sourceUrl: 'https://en.wikipedia.org/wiki/IPhone_(1st_generation)',
  },
  {
    year: 2020,
    title: 'COVID-19 declared a pandemic',
    summary:
      'The World Health Organization characterized COVID-19 as a pandemic in March 2020.',
    sourceUrl: 'https://en.wikipedia.org/wiki/COVID-19_pandemic',
  },
]

async function main() {
  await mkdir(outDir, { recursive: true })
  const pack = {
    version: 1,
    generatedAt: new Date().toISOString(),
    note: 'Year-level context only. Not anniversary-precise. Empty for years without curated entries.',
    yearContext,
  }
  const outFile = path.join(outDir, 'year-context.json')
  await writeFile(outFile, JSON.stringify(pack, null, 2) + '\n', 'utf8')
  console.log(`Wrote ${outFile} (${yearContext.length} year entries)`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
