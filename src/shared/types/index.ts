export type SportId = 'pickleball' | 'cricket'

export interface SportMeta {
  id: SportId
  label: string
  tagline: string
  accentVar: '--color-pickle' | '--color-cricket'
  available: boolean
}

export const SPORTS: SportMeta[] = [
  {
    id: 'pickleball',
    label: 'Pickleball',
    tagline: 'Round robin boxes, auto standings, auto finals',
    accentVar: '--color-pickle',
    available: true,
  },
  {
    id: 'cricket',
    label: 'Cricket',
    tagline: 'Toss, live scoring, ball by ball',
    accentVar: '--color-cricket',
    available: true,
  },
]
