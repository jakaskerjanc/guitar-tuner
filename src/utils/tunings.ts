import type { InstrumentId, InstrumentString, Tuning } from '../types/tuner'

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

/** MIDI number for a scientific-pitch note (C-1 = 0, A4 = 69). */
export function midi(name: string, oct: number): number {
  return NOTE_NAMES.indexOf(name) + (oct + 1) * 12
}

export function freqToMidiFloat(freq: number, refA: number): number {
  return 69 + 12 * Math.log2(freq / refA)
}

export function midiToFreq(m: number, refA: number): number {
  return refA * Math.pow(2, (m - 69) / 12)
}

export function noteInfo(m: number): { name: string; oct: number } {
  return { name: NOTE_NAMES[((m % 12) + 12) % 12], oct: Math.floor(m / 12) - 1 }
}

type RawString = Omit<InstrumentString, 'midi'>

function build(id: InstrumentId, label: string, strings: RawString[]): Tuning {
  return { id, label, strings: strings.map((s) => ({ ...s, midi: midi(s.name, s.oct) })) }
}

// Strings listed high string-number (lowest/thickest) to low.
export const TUNINGS: Record<InstrumentId, Tuning> = {
  guitar: build('guitar', '6-str Guitar', [
    { str: 6, name: 'E', oct: 2 },
    { str: 5, name: 'A', oct: 2 },
    { str: 4, name: 'D', oct: 3 },
    { str: 3, name: 'G', oct: 3 },
    { str: 2, name: 'B', oct: 3 },
    { str: 1, name: 'E', oct: 4 },
  ]),
  bass: build('bass', '4-str Bass', [
    { str: 4, name: 'E', oct: 1 },
    { str: 3, name: 'A', oct: 1 },
    { str: 2, name: 'D', oct: 2 },
    { str: 1, name: 'G', oct: 2 },
  ]),
  ukulele: build('ukulele', 'Ukulele', [
    { str: 4, name: 'G', oct: 4 },
    { str: 3, name: 'C', oct: 4 },
    { str: 2, name: 'E', oct: 4 },
    { str: 1, name: 'A', oct: 4 },
  ]),
}

export const INSTRUMENT_IDS = Object.keys(TUNINGS) as InstrumentId[]
