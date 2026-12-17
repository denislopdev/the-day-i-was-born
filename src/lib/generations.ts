import type { GenerationInfo } from '../types/history'

/**
 * Broad, commonly cited Western cohort bands for educational exploration.
 * Boundaries vary by demographer; presented as approximate labels only.
 */
export const GENERATIONS: GenerationInfo[] = [
  {
    id: 'greatest',
    name: 'Greatest Generation',
    startYear: 1901,
    endYear: 1927,
    summary:
      'Came of age through the Great Depression and World War II. Often associated with civic duty and collective sacrifice.',
  },
  {
    id: 'silent',
    name: 'Silent Generation',
    startYear: 1928,
    endYear: 1945,
    summary:
      'Grew up in wartime and early Cold War years. Frequently described as cautious, hardworking, and institution-minded.',
  },
  {
    id: 'boomer',
    name: 'Baby Boomers',
    startYear: 1946,
    endYear: 1964,
    summary:
      'Born during the post-war birth surge. Associated with expanding suburbs, civil rights movements, and mass media culture.',
  },
  {
    id: 'genx',
    name: 'Generation X',
    startYear: 1965,
    endYear: 1980,
    summary:
      'Came of age amid rising divorce rates, latchkey childhoods, and the early personal-computer era.',
  },
  {
    id: 'millennial',
    name: 'Millennials',
    startYear: 1981,
    endYear: 1996,
    summary:
      'Came of age with the internet and mobile phones. Often linked to the 2008 financial crisis and delayed traditional milestones.',
  },
  {
    id: 'genz',
    name: 'Generation Z',
    startYear: 1997,
    endYear: 2012,
    summary:
      'First generation to grow up with smartphones and social media as default infrastructure.',
  },
  {
    id: 'genalpha',
    name: 'Generation Alpha',
    startYear: 2013,
    endYear: null,
    summary:
      'Born into ubiquitous streaming, AI assistants, and always-on connectivity. Still forming as a cohort.',
  },
]

export function generationForYear(year: number): GenerationInfo | null {
  return (
    GENERATIONS.find((g) => {
      if (year < g.startYear) return false
      if (g.endYear == null) return true
      return year <= g.endYear
    }) ?? null
  )
}
