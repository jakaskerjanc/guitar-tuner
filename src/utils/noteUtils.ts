import { GUITAR_STRINGS } from './guitarStrings'
import type { GuitarString } from '../types/tuner'

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export function frequencyToNoteName(frequency: number): string {
  const midiNote = 12 * Math.log2(frequency / 440) + 69
  const rounded = Math.round(midiNote)
  const octave = Math.floor(rounded / 12) - 1
  const noteIndex = ((rounded % 12) + 12) % 12
  return `${NOTE_NAMES[noteIndex]}${octave}`
}

export function centsBetween(f1: number, f2: number): number {
  return 1200 * Math.log2(f1 / f2)
}

export function findNearestString(frequency: number): GuitarString {
  let nearest = GUITAR_STRINGS[0]
  let minAbsCents = Infinity
  for (const gs of GUITAR_STRINGS) {
    const absCents = Math.abs(centsBetween(frequency, gs.frequency))
    if (absCents < minAbsCents) {
      minAbsCents = absCents
      nearest = gs
    }
  }
  return nearest
}

export function centsFromString(frequency: number, guitarString: GuitarString): number {
  return centsBetween(frequency, guitarString.frequency)
}
