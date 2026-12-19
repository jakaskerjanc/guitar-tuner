import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { TuneSide } from '../tuner/inTune'

export type MicStatus = 'idle' | 'requesting' | 'listening' | 'denied' | 'unsupported' | 'error'

export interface Reading {
  /** A steady pitch is being measured right now. */
  hasPitch: boolean
  /** Smoothed frequency, Hz. */
  hz: number | null
  /** Signed cents from the target. */
  cents: number | null
  side: TuneSide
  /** Target pitch as sounding semitones from C0 (capo applied). */
  targetPitch: number | null
  targetHz: number | null
  /** Pitch whose name is shown (capo removed). */
  notePitch: number | null
  /** Matched string index (strings mode). */
  stringIndex: number | null
}

export const EMPTY_READING: Readonly<Reading> = Object.freeze({
  hasPitch: false,
  hz: null,
  cents: null,
  side: 'none',
  targetPitch: null,
  targetHz: null,
  notePitch: null,
  stringIndex: null,
})

export const useTuner = defineStore('tuner', () => {
  const status = ref<MicStatus>('idle')
  const errorDetail = ref('')
  /** Latest reading; while the pitch is gone the last note stays here with hasPitch false. */
  const reading = ref<Reading>({ ...EMPTY_READING })
  /** In-tune confirmed (held through short wobbles). */
  const confirmed = ref(false)
  /** Strings confirmed in tune since the tuning was chosen. */
  const tuned = ref<boolean[]>([])

  function resetSession(stringCount: number) {
    reading.value = { ...EMPTY_READING }
    confirmed.value = false
    tuned.value = Array.from({ length: stringCount }, () => false)
  }

  return { status, errorDetail, reading, confirmed, tuned, resetSession }
})
