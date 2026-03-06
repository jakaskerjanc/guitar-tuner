import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { GUITAR_STRINGS } from '../utils/guitarStrings'
import { findNearestString } from '../utils/noteUtils'
import type { PermissionState, TuningStatus } from '../types/tuner'

export const useTunerStore = defineStore('tuner', () => {
  const isListening = ref(false)
  const permissionState = ref<PermissionState>('idle')
  const detectedFrequency = ref<number | null>(null)
  const detectedNoteName = ref<string | null>(null)
  const centsDeviation = ref<number | null>(null)
  const targetStringIndex = ref(0)
  const isAutoDetect = ref(true)
  const detectionConfidence = ref(0)

  const targetString = computed(() => GUITAR_STRINGS[targetStringIndex.value])

  const tuningStatus = computed((): TuningStatus => {
    const cents = centsDeviation.value
    if (cents === null || detectionConfidence.value < 0.5) return null
    if (Math.abs(cents) < 5) return 'in-tune'
    return cents < 0 ? 'flat' : 'sharp'
  })

  const nearestString = computed(() => {
    if (detectedFrequency.value === null) return null
    return findNearestString(detectedFrequency.value)
  })

  function startListening() {
    isListening.value = true
    permissionState.value = 'granted'
  }

  function stopListening() {
    isListening.value = false
    detectedFrequency.value = null
    detectedNoteName.value = null
    centsDeviation.value = null
    detectionConfidence.value = 0
  }

  function setTargetString(index: number) {
    if (index >= 0 && index < GUITAR_STRINGS.length) {
      targetStringIndex.value = index
      isAutoDetect.value = false
    }
  }

  function toggleAutoDetect() {
    isAutoDetect.value = !isAutoDetect.value
  }

  function setPermissionState(state: PermissionState) {
    permissionState.value = state
  }

  function updateDetection(
    freq: number,
    note: string,
    cents: number,
    confidence: number
  ) {
    detectedFrequency.value = freq
    detectedNoteName.value = note
    centsDeviation.value = cents
    detectionConfidence.value = confidence
  }

  return {
    isListening,
    permissionState,
    detectedFrequency,
    detectedNoteName,
    centsDeviation,
    targetStringIndex,
    isAutoDetect,
    detectionConfidence,
    targetString,
    tuningStatus,
    nearestString,
    startListening,
    stopListening,
    setTargetString,
    toggleAutoDetect,
    setPermissionState,
    updateDetection,
  }
})
