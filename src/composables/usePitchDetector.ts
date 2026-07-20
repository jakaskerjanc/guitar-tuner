import { watch, onUnmounted } from 'vue'
import type { ShallowRef } from 'vue'
import { useTunerStore } from '../stores/tuner'
import { yin } from '../utils/yin'
import { freqToMidiFloat, midiToFreq, noteInfo } from '../utils/tunings'
import type { Detection, InstrumentString } from '../types/tuner'

const BUFFER_SIZE = 2048
const RMS_THRESHOLD = 0.01
/** Log-domain smoothing weight for the previous frequency estimate. */
const FREQ_SMOOTH = 0.78
/** Hold the last reading for this many silent frames to avoid flicker. */
const SILENCE_HOLD_FRAMES = 18

export function usePitchDetector(analyserNode: ShallowRef<AnalyserNode | null>) {
  const store = useTunerStore()
  const buffer = new Float32Array(BUFFER_SIZE)

  let rafHandle = 0
  let smoothFreq: number | null = null
  let lastResult: Detection | null = null
  let silentFrames = 0

  function rms(buf: Float32Array): number {
    let sum = 0
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
    return Math.sqrt(sum / buf.length)
  }

  function analyze(freq: number): Detection {
    const refA = store.refA
    const mFloat = freqToMidiFloat(freq, refA)

    let targetM: number
    let string: InstrumentString | null = null

    if (store.mode === 'instrument') {
      let best = store.tuning.strings[0]
      let bestDiff = Infinity
      for (const s of store.tuning.strings) {
        const d = Math.abs(mFloat - s.midi)
        if (d < bestDiff) {
          bestDiff = d
          best = s
        }
      }
      targetM = best.midi
      string = best
    } else {
      targetM = Math.round(mFloat)
    }

    const cents = Math.max(-50, Math.min(50, (mFloat - targetM) * 100))
    const info = noteInfo(targetM)
    return {
      detected: true,
      freq,
      note: info.name,
      octave: info.oct,
      cents,
      targetFreq: midiToFreq(targetM, refA),
      string,
    }
  }

  function loop() {
    rafHandle = requestAnimationFrame(loop)
    const analyser = analyserNode.value
    if (!analyser) return

    analyser.getFloatTimeDomainData(buffer)

    let result: Detection
    const freq = rms(buffer) < RMS_THRESHOLD ? -1 : yin(buffer, analyser.context.sampleRate)

    if (freq > 0 && freq < 2000) {
      silentFrames = 0
      smoothFreq = smoothFreq == null ? freq : smoothFreq * FREQ_SMOOTH + freq * (1 - FREQ_SMOOTH)
      result = analyze(smoothFreq)
      lastResult = result
    } else {
      silentFrames++
      if (silentFrames < SILENCE_HOLD_FRAMES && lastResult) {
        result = lastResult
      } else {
        smoothFreq = null
        lastResult = null
        result = {
          detected: false,
          freq: null,
          note: null,
          octave: null,
          cents: null,
          targetFreq: null,
          string: null,
        }
      }
    }

    store.updateDetection(result)
  }

  function startLoop() {
    if (rafHandle) return
    loop()
  }

  function stopLoop() {
    if (rafHandle) {
      cancelAnimationFrame(rafHandle)
      rafHandle = 0
    }
    smoothFreq = null
    lastResult = null
    silentFrames = 0
  }

  watch(analyserNode, (node) => {
    if (node) startLoop()
    else stopLoop()
  })

  onUnmounted(stopLoop)

  return { startLoop, stopLoop }
}
