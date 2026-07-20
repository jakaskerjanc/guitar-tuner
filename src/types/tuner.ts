export interface InstrumentString {
  /** String number as printed on the instrument (highest number = lowest/thickest string). */
  str: number
  /** Note letter, e.g. 'E', 'A', 'C#'. */
  name: string
  /** Scientific octave. */
  oct: number
  /** MIDI note number (A4 = 69). */
  midi: number
}

export interface Tuning {
  id: InstrumentId
  label: string
  strings: InstrumentString[]
}

export type InstrumentId = 'guitar' | 'bass' | 'ukulele'

/** chromatic = detect any note; instrument = snap to nearest string in tuning. */
export type TunerMode = 'chromatic' | 'instrument'

export type PermissionState = 'idle' | 'requesting' | 'granted' | 'denied'

export interface Detection {
  detected: boolean
  freq: number | null
  /** Note letter of the target (rounded) note. */
  note: string | null
  octave: number | null
  /** Cents offset from the target, clamped to [-50, 50]. */
  cents: number | null
  targetFreq: number | null
  /** Matched string (instrument mode only). */
  string: InstrumentString | null
}
