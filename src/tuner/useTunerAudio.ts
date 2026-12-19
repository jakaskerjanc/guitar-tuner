import { onUnmounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { TunerEngine } from '../dsp/engine'
import { nextPow2 } from '../dsp/fft'
import { rangeForTuning, semitoneToHz } from '../dsp/pitchDetector'
import { matchString } from '../music/tunings'
import { useSettings } from '../stores/settings'
import { EMPTY_READING, useTuner, type Reading } from '../stores/tuner'
import { live } from './bus'
import { playChime } from './chime'
import { InTuneTracker, sideOf } from './inTune'

/** Analysis steps per second. */
const ANALYSIS_FPS = 30

/**
 * Microphone -> AnalyserNode -> TunerEngine at ANALYSIS_FPS steps per second.
 * Owns the audio graph, the wake lock and the in-tune confirmation.
 */
export function useTunerAudio() {
  const settings = useSettings()
  const tuner = useTuner()
  const { tuning, tolerance, fullScale } = storeToRefs(settings)

  let ctx: AudioContext | null = null
  let stream: MediaStream | null = null
  let analyser: AnalyserNode | null = null
  let engine: TunerEngine | null = null
  let buffer = new Float32Array(0)
  let timer = 0
  let lastStep = 0
  let wakeLock: { release(): Promise<void> } | null = null
  const tracker = new InTuneTracker()

  function buildEngine() {
    if (!ctx || !analyser) return
    const range = rangeForTuning(tuning.value.pitches, settings.shift, settings.a4)
    engine = new TunerEngine({ sampleRate: ctx.sampleRate, fps: ANALYSIS_FPS, a4: settings.a4, ...range })
    analyser.fftSize = Math.min(32768, Math.max(2048, nextPow2(engine.windowSize)))
    buffer = new Float32Array(analyser.fftSize)
    tracker.reset()
    restartTimer()
  }

  function restartTimer() {
    if (timer) clearInterval(timer)
    timer = 0
    if (!engine) return
    lastStep = performance.now()
    timer = window.setInterval(step, 1000 / ANALYSIS_FPS)
  }

  function readingFor(semitone: number, prev: Reading): Reading {
    if (Number.isNaN(semitone)) return { ...prev, hasPitch: false, side: 'none' }
    const shift = settings.shift
    const hz = semitoneToHz(semitone, settings.a4)
    let notePitch: number
    let stringIndex: number | null
    if (settings.viewMode === 'strings') {
      stringIndex = matchString(tuning.value, semitone, shift)
      if (stringIndex == null) {
        return { ...EMPTY_READING, hasPitch: true, hz, notePitch: Math.round(semitone - shift) }
      }
      notePitch = tuning.value.pitches[stringIndex]
    } else {
      notePitch = Math.round(semitone - shift)
      const open = tuning.value.pitches.indexOf(notePitch)
      stringIndex = open >= 0 ? open : null
    }
    const targetPitch = notePitch + shift
    const cents = (semitone - targetPitch) * 100
    return {
      hasPitch: true,
      hz,
      cents,
      side: sideOf(cents, tolerance.value),
      targetPitch,
      targetHz: semitoneToHz(targetPitch, settings.a4),
      notePitch,
      stringIndex,
    }
  }

  function step() {
    if (!engine || !analyser || document.hidden) return
    const now = performance.now()
    const dt = Math.min(250, now - lastStep)
    lastStep = now

    analyser.getFloatTimeDomainData(buffer)
    const frame = engine.process(buffer)
    const r = readingFor(frame.semitone, tuner.reading)
    tuner.reading = r

    const key =
      r.targetPitch == null ? null : settings.viewMode === 'strings' ? `s${r.stringIndex}` : `n${r.targetPitch}`
    const event = tracker.update(r.side, key, dt, settings.quickTune)
    tuner.confirmed = tracker.confirmed
    if (event === 'confirmed') {
      live.burstAt = now / 1000
      if (r.stringIndex != null) tuner.tuned[r.stringIndex] = true
      if (settings.beep && ctx) playChime(ctx)
    } else if (event === 'drifted' && r.stringIndex != null) {
      tuner.tuned[r.stringIndex] = false
    }

    live.seq++
    live.t = now / 1000
    live.active = frame.active || r.hasPitch
    live.pos = r.hasPitch && r.cents != null ? r.cents / fullScale.value : NaN
    live.locked = tracker.confirmed && r.side === 'in'
    live.progress = tracker.progress
    live.side = r.hasPitch ? r.side : 'none'
    if (r.targetHz) live.periodHz = r.targetHz
    else if (r.hz) live.periodHz = r.hz
  }

  async function requestWakeLock() {
    const wl = (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } })
      .wakeLock
    if (!wl || document.hidden) return
    try {
      wakeLock = await wl.request('screen')
    } catch {
      /* not allowed right now (battery saver, unfocused); the next visibility change retries */
    }
  }

  async function onVisibility() {
    if (document.hidden || !ctx) return
    if (ctx.state !== 'running') {
      try {
        await ctx.resume()
      } catch {
        /* resumes on the next user gesture instead */
      }
    }
    requestWakeLock()
  }

  async function start() {
    if (tuner.status === 'requesting' || tuner.status === 'listening') return
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      tuner.status = 'unsupported'
      return
    }
    tuner.status = 'requesting'
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      })
      ctx = new AudioContext({ latencyHint: 'interactive' })
      if (ctx.state === 'suspended') await ctx.resume()
      const source = ctx.createMediaStreamSource(stream)
      analyser = ctx.createAnalyser()
      analyser.smoothingTimeConstant = 0
      source.connect(analyser)
      live.analyser = analyser
      tuner.resetSession(tuning.value.pitches.length)
      buildEngine()
      tuner.status = 'listening'
      document.addEventListener('visibilitychange', onVisibility)
      requestWakeLock()
    } catch (err) {
      const name = err instanceof DOMException ? err.name : ''
      tuner.status = name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error'
      tuner.errorDetail = name === 'NotFoundError' ? 'No microphone was found.' : ''
      stop()
    }
  }

  function stop() {
    if (timer) clearInterval(timer)
    timer = 0
    document.removeEventListener('visibilitychange', onVisibility)
    wakeLock?.release().catch(() => {})
    wakeLock = null
    stream?.getTracks().forEach((t) => t.stop())
    stream = null
    ctx?.close().catch(() => {})
    ctx = null
    analyser = null
    live.analyser = null
    engine = null
    if (tuner.status === 'listening' || tuner.status === 'requesting') tuner.status = 'idle'
  }

  watch(
    () => [tuning.value.id, settings.shift, settings.a4],
    () => {
      tuner.resetSession(tuning.value.pitches.length)
      buildEngine()
    },
  )

  watch(
    () => [settings.viewMode, settings.precision, settings.highTolerance],
    () => {
      tracker.reset()
      tuner.confirmed = false
    },
  )

  onUnmounted(stop)

  return { start, stop }
}
