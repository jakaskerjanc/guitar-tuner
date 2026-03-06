import { watch, onUnmounted } from 'vue'
import type { ShallowRef } from 'vue'
import { useTunerStore } from '../stores/tuner'
import { yin } from '../utils/yin'
import { frequencyToNoteName, centsFromString, findNearestString } from '../utils/noteUtils'
import { GUITAR_STRINGS } from '../utils/guitarStrings'

const BUFFER_SIZE = 2048
const RMS_THRESHOLD = 0.01
const EMA_ALPHA = 0.15
const AUTO_DETECT_HOLD_MS = 500

export function usePitchDetector(analyserNode: ShallowRef<AnalyserNode | null>) {
  const store = useTunerStore()
  const buffer = new Float32Array(BUFFER_SIZE)

  let rafHandle = 0
  let smoothedCents = 0
  let autoDetectCandidateIndex = -1
  let autoDetectCandidateSince = 0

  function rms(buf: Float32Array): number {
    let sum = 0
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
    return Math.sqrt(sum / buf.length)
  }

  function loop() {
    rafHandle = requestAnimationFrame(loop)
    const analyser = analyserNode.value
    if (!analyser) return

    analyser.getFloatTimeDomainData(buffer)

    if (rms(buffer) < RMS_THRESHOLD) {
      store.updateDetection(0, '', 0, 0)
      smoothedCents = 0
      return
    }

    const sampleRate = analyser.context.sampleRate
    const freq = yin(buffer, sampleRate)

    if (freq <= 0) {
      store.updateDetection(0, '', 0, 0)
      return
    }

    const noteName = frequencyToNoteName(freq)

    // Auto-detect: find nearest string with hysteresis
    if (store.isAutoDetect) {
      const nearest = findNearestString(freq)
      if (nearest.index === autoDetectCandidateIndex) {
        if (Date.now() - autoDetectCandidateSince >= AUTO_DETECT_HOLD_MS) {
          store.targetStringIndex = nearest.index
        }
      } else {
        autoDetectCandidateIndex = nearest.index
        autoDetectCandidateSince = Date.now()
      }
    }

    const targetString = GUITAR_STRINGS[store.targetStringIndex]
    const rawCents = centsFromString(freq, targetString)

    // Clamp to reasonable range before smoothing
    const clampedCents = Math.max(-50, Math.min(50, rawCents))
    smoothedCents = smoothedCents * (1 - EMA_ALPHA) + clampedCents * EMA_ALPHA

    // Confidence: how close we are to the target string (within 1 semitone = 100 cents)
    const absDeviation = Math.abs(centsFromString(freq, targetString))
    const confidence = absDeviation < 100 ? 1 - absDeviation / 100 : 0

    store.updateDetection(freq, noteName, smoothedCents, confidence)
  }

  function startLoop() {
    if (rafHandle) return
    loop()
  }

  function stopLoop() {
    if (rafHandle) {
      cancelAnimationFrame(rafHandle)
      rafHandle = 0
      smoothedCents = 0
      autoDetectCandidateIndex = -1
    }
  }

  watch(analyserNode, (node) => {
    if (node) startLoop()
    else stopLoop()
  })

  onUnmounted(stopLoop)

  return { startLoop, stopLoop }
}
