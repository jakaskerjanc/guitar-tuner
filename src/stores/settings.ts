import { defineStore } from 'pinia'
import { computed, reactive, toRefs, watch } from 'vue'
import { DEFAULT_TUNING_ID, TUNINGS, tuningById } from '../music/tunings'

export type ViewMode = 'strings' | 'chromatic'
export type Precision = 'med' | 'high'

export interface Settings {
  tuningId: string
  /** Most recent first, at most 4; the current tuning leads. */
  recent: string[]
  viewMode: ViewMode
  precision: Precision
  /** In-tune window for HIGH precision, in cents. */
  highTolerance: number
  quickTune: boolean
  pitchInfo: boolean
  beep: boolean
  /** Concert pitch, Hz. */
  a4: number
  /** Capo / transpose, semitones. */
  shift: number
}

export const DEFAULTS: Readonly<Settings> = Object.freeze({
  tuningId: DEFAULT_TUNING_ID,
  recent: [DEFAULT_TUNING_ID],
  viewMode: 'strings',
  precision: 'med',
  highTolerance: 2.5,
  quickTune: false,
  pitchInfo: false,
  beep: true,
  a4: 440,
  shift: 0,
})

export const A4_RANGE = { min: 415, max: 466 } as const
export const SHIFT_RANGE = { min: -12, max: 12 } as const
export const HIGH_TOLERANCE_RANGE = { min: 0.5, max: 4.5, step: 0.5 } as const
export const RECENT_MAX = 4

const STORAGE_KEY = 'tuner.settings.v1'

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

function load(): Settings {
  const base: Settings = { ...DEFAULTS, recent: [...DEFAULTS.recent] }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return base
    const s = JSON.parse(raw) as Partial<Settings>
    const known = new Set(TUNINGS.map((t) => t.id))
    return {
      tuningId: typeof s.tuningId === 'string' && known.has(s.tuningId) ? s.tuningId : base.tuningId,
      recent: Array.isArray(s.recent) ? s.recent.filter((id) => known.has(id)).slice(0, RECENT_MAX) : base.recent,
      viewMode: s.viewMode === 'chromatic' ? 'chromatic' : 'strings',
      precision: s.precision === 'high' ? 'high' : 'med',
      highTolerance:
        typeof s.highTolerance === 'number'
          ? clamp(s.highTolerance, HIGH_TOLERANCE_RANGE.min, HIGH_TOLERANCE_RANGE.max)
          : base.highTolerance,
      quickTune: s.quickTune === true,
      pitchInfo: s.pitchInfo === true,
      beep: s.beep !== false,
      a4: typeof s.a4 === 'number' ? clamp(Math.round(s.a4), A4_RANGE.min, A4_RANGE.max) : base.a4,
      shift: typeof s.shift === 'number' ? clamp(Math.round(s.shift), SHIFT_RANGE.min, SHIFT_RANGE.max) : base.shift,
    }
  } catch {
    return base
  }
}

export const useSettings = defineStore('settings', () => {
  const state = reactive<Settings>(load())

  watch(
    state,
    (s) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
      } catch {
        /* storage full or blocked: settings stay for this session */
      }
    },
    { deep: true },
  )

  const tuning = computed(() => tuningById(state.tuningId))
  /** In-tune window, cents. */
  const tolerance = computed(() => (state.precision === 'high' ? state.highTolerance : 5))
  /** Needle full scale, cents either side. */
  const fullScale = computed(() => (state.precision === 'high' ? 25 : 50))

  function selectTuning(id: string) {
    state.tuningId = tuningById(id).id
    state.recent = [state.tuningId, ...state.recent.filter((r) => r !== state.tuningId)].slice(0, RECENT_MAX)
  }

  function setA4(v: number) {
    state.a4 = clamp(Math.round(v), A4_RANGE.min, A4_RANGE.max)
  }

  function setShift(v: number) {
    state.shift = clamp(Math.round(v), SHIFT_RANGE.min, SHIFT_RANGE.max)
  }

  function setHighTolerance(v: number) {
    state.highTolerance = clamp(Math.round(v * 2) / 2, HIGH_TOLERANCE_RANGE.min, HIGH_TOLERANCE_RANGE.max)
  }

  /** Restore every setting except the tuning choice and its history. */
  function restoreDefaults() {
    const { tuningId, recent } = state
    Object.assign(state, { ...DEFAULTS, tuningId, recent })
  }

  return {
    ...toRefs(state),
    tuning,
    tolerance,
    fullScale,
    selectTuning,
    setA4,
    setShift,
    setHighTolerance,
    restoreDefaults,
  }
})
