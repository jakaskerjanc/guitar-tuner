/**
 * Tunings as semitones from C0 (C0 = 0, A4 = 57, MIDI = pitch + 12),
 * one entry per string in string order (the first is the highest-numbered string).
 */

export type Family = 'Guitar' | 'Bass' | 'Banjo' | 'Mandolin' | 'Ukulele'

export interface Tuning {
  id: string
  family: Family
  /** Full name for the picker. */
  name: string
  /** Compact label for the top bar. */
  short: string
  pitches: readonly number[]
}

const GUITAR6 = [28, 33, 38, 43, 47, 52] as const

/** Standard six-string guitar plus a per-string offset. */
const g6 = (offsets: readonly number[]) => GUITAR6.map((p, i) => p + offsets[i])

/** Within each family, most common first; the picker shows them in this order. */
export const TUNINGS: readonly Tuning[] = [
  { id: 'Guitar6', family: 'Guitar', name: 'Standard', short: 'Guitar', pitches: GUITAR6 },
  { id: 'DropD', family: 'Guitar', name: 'Drop D', short: 'Drop D', pitches: g6([-2, 0, 0, 0, 0, 0]) },
  { id: 'DADGAD', family: 'Guitar', name: 'DADGAD', short: 'DADGAD', pitches: g6([-2, 0, 0, 0, -2, -2]) },
  { id: 'OpenG', family: 'Guitar', name: 'Open G', short: 'Open G', pitches: g6([-2, -2, 0, 0, 0, -2]) },
  { id: 'OpenD', family: 'Guitar', name: 'Open D', short: 'Open D', pitches: g6([-2, 0, 0, -1, -2, -2]) },
  { id: 'OpenE', family: 'Guitar', name: 'Open E', short: 'Open E', pitches: g6([0, 2, 2, 1, 0, 0]) },
  { id: 'DoubleDropD', family: 'Guitar', name: 'Double drop D', short: 'Dbl drop D', pitches: g6([-2, 0, 0, 0, 0, -2]) },
  { id: 'OpenA', family: 'Guitar', name: 'Open A', short: 'Open A', pitches: g6([0, 0, 2, 2, 2, 0]) },
  { id: 'Guitar7', family: 'Guitar', name: '7-string', short: 'Guitar 7', pitches: [23, 28, 33, 38, 43, 47, 52] },
  { id: 'Guitar8', family: 'Guitar', name: '8-string', short: 'Guitar 8', pitches: [18, 23, 28, 33, 38, 43, 47, 52] },
  { id: 'Guitar9', family: 'Guitar', name: '9-string', short: 'Guitar 9', pitches: [13, 18, 23, 28, 33, 38, 43, 47, 52] },
  { id: 'Uke', family: 'Ukulele', name: 'Standard, high G', short: 'Ukulele', pitches: [55, 48, 52, 57] },
  { id: 'TenorUke', family: 'Ukulele', name: 'Standard, low G', short: 'Low-G uke', pitches: [43, 48, 52, 57] },
  { id: 'BariUke', family: 'Ukulele', name: 'Baritone', short: 'Bari uke', pitches: [38, 43, 47, 52] },
  { id: 'BassUke', family: 'Ukulele', name: 'Bass', short: 'Bass uke', pitches: [28, 33, 38, 43] },
  { id: 'Bass4', family: 'Bass', name: '4-string', short: 'Bass', pitches: [16, 21, 26, 31] },
  { id: 'Bass5', family: 'Bass', name: '5-string', short: 'Bass 5', pitches: [11, 16, 21, 26, 31] },
  { id: 'Bass5Tenor', family: 'Bass', name: '5-string, high C', short: 'Bass 5 C', pitches: [16, 21, 26, 31, 36] },
  { id: 'Bass6', family: 'Bass', name: '6-string', short: 'Bass 6', pitches: [11, 16, 21, 26, 31, 36] },
  { id: 'Banjo5', family: 'Banjo', name: '5-string, open G', short: 'Banjo', pitches: [55, 38, 43, 47, 50] },
  { id: 'BanjoPlectrum', family: 'Banjo', name: 'Plectrum', short: 'Banjo plec.', pitches: [36, 43, 47, 50] },
  { id: 'BanjoTenor', family: 'Banjo', name: 'Tenor', short: 'Banjo tenor', pitches: [36, 43, 50, 57] },
  { id: 'Mandolin', family: 'Mandolin', name: 'Standard', short: 'Mandolin', pitches: [43, 50, 57, 64] },
]

export const FAMILIES: readonly Family[] = ['Guitar', 'Ukulele', 'Bass', 'Banjo', 'Mandolin']

export const DEFAULT_TUNING_ID = 'Guitar6'

export function tuningById(id: string): Tuning {
  return TUNINGS.find((t) => t.id === id) ?? TUNINGS[0]
}

const LETTERS = ['C', 'C', 'D', 'D', 'E', 'F', 'F', 'G', 'G', 'A', 'A', 'B']
const SHARP = [false, true, false, true, false, false, true, false, true, false, true, false]

export interface NoteName {
  letter: string
  sharp: boolean
  octave: number
}

/** Name of a whole semitone counted from C0. */
export function noteName(pitch: number): NoteName {
  const pc = ((pitch % 12) + 12) % 12
  return { letter: LETTERS[pc], sharp: SHARP[pc], octave: Math.floor(pitch / 12) }
}

/** Plain-text note name, e.g. "C#4", "E2". */
export function noteLabel(pitch: number, withOctave = true): string {
  const n = noteName(pitch)
  return n.letter + (n.sharp ? '♯' : '') + (withOctave ? n.octave : '')
}

/** String number as printed on the instrument: the first entry is the highest number. */
export function stringNumber(tuning: Tuning, index: number): number {
  return tuning.pitches.length - index
}

/**
 * Index of the string a played pitch belongs to, or null. Boundaries sit at the
 * midpoints between neighbouring (pitch-sorted) strings, capped 2.5 semitones
 * above each string; anything below the lowest string matches it.
 * `pitch` and the tuning are compared after `shift` (capo) is applied.
 */
export function matchString(tuning: Tuning, pitch: number, shift = 0): number | null {
  const order = tuning.pitches.map((p, i) => ({ p: p + shift, i })).sort((a, b) => a.p - b.p)
  for (let k = 0; k < order.length; k++) {
    const cur = order[k]
    const next = order[k + 1]
    const upper = Math.min(next ? (cur.p + next.p) / 2 : Infinity, cur.p + 2.5)
    if (pitch <= upper) return cur.i
  }
  return null
}
