import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { TUNINGS } from '../utils/tunings'
import type { Detection, InstrumentId, PermissionState, TunerMode } from '../types/tuner'

/** Cents within ±TOLERANCE count as in tune. */
export const TOLERANCE = 5

const EMPTY: Detection = {
  detected: false,
  freq: null,
  note: null,
  octave: null,
  cents: null,
  targetFreq: null,
  string: null,
}

export const useTunerStore = defineStore('tuner', () => {
  const isListening = ref(false)
  const permissionState = ref<PermissionState>('idle')

  const refA = ref(440)
  const instrument = ref<InstrumentId>('guitar')
  const mode = ref<TunerMode>('chromatic')

  const detection = ref<Detection>({ ...EMPTY })

  const tuning = computed(() => TUNINGS[instrument.value])

  /** String currently detected under the tuner (instrument mode only). */
  const detectedString = computed(() =>
    mode.value === 'instrument' && detection.value.detected ? detection.value.string : null,
  )

  function startListening() {
    isListening.value = true
    permissionState.value = 'granted'
  }

  function stopListening() {
    isListening.value = false
    detection.value = { ...EMPTY }
  }

  function setPermissionState(state: PermissionState) {
    permissionState.value = state
  }

  function setInstrument(id: InstrumentId) {
    instrument.value = id
  }

  function setMode(m: TunerMode) {
    mode.value = m
  }

  function toggleAuto() {
    mode.value = mode.value === 'chromatic' ? 'instrument' : 'chromatic'
  }

  /** Adjust reference pitch, clamped to a sane concert range. */
  function stepRefA(delta: number) {
    refA.value = Math.max(432, Math.min(446, refA.value + delta))
  }

  function updateDetection(d: Detection) {
    detection.value = d
  }

  return {
    isListening,
    permissionState,
    refA,
    instrument,
    mode,
    detection,
    tuning,
    detectedString,
    startListening,
    stopListening,
    setPermissionState,
    setInstrument,
    setMode,
    toggleAuto,
    stepRefA,
    updateDetection,
  }
})
