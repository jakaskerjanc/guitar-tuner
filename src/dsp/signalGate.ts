/**
 * Signal gate, note-state machine and pitch smoother.
 *
 * LoudnessGate: level 0..1 = min(spectral confidence, amplitude level).
 *  - Spectral confidence: last 1024 samples, whitened power spectrum; the ratio
 *    of sqrt(peak) to a running-minimum noise floor must clear 50 before the
 *    confidence rises above zero. Instant attack, release 0.35 per frame.
 *  - Amplitude level: chunk peak against a running-minimum floor of recent
 *    peaks; 0.5 at 5% above twice the floor. Attack 0.8, release 0.5.
 *
 * Note state: the onset threshold is zero, so any level above zero starts a
 * note, and only a failed harmonic search ends one (the real thresholds live
 * inside the level itself).
 *
 * PitchSmoother: 0.3 s history of fractional semitones, no reading unless the
 * window is at least 90% filled and spans at most half a semitone; the shown
 * pitch is a weighted mean (newest 1, x0.7 per older reading).
 */
import { FFT, hamming, whiten } from './fft'

export const NoteState = {
  Idle: 1,
  Onset: 2,
  Sustained: 3,
  Release: 4,
} as const
export type NoteState = (typeof NoteState)[keyof typeof NoteState]

export function isActive(s: NoteState): boolean {
  return s === NoteState.Onset || s === NoteState.Sustained
}

/** Advance the note state from the gate level (threshold 0). */
export function nextState(state: NoteState, level: number): NoteState {
  if (isActive(state)) return NoteState.Sustained
  return level > 0 ? NoteState.Onset : NoteState.Idle
}

/** The pitch search found nothing: a sustained note releases, anything else idles. */
export function failedState(state: NoteState): NoteState {
  return state === NoteState.Sustained ? NoteState.Release : NoteState.Idle
}

export class LoudnessGate {
  static readonly N = 1024
  private static readonly G = Math.pow(0.5, 1 / 950)
  private static readonly E = Math.log(0.5) / Math.log(Math.sin(Math.PI / 40))

  private readonly fft = new FFT(LoudnessGate.N)
  private readonly window = hamming(LoudnessGate.N)
  private readonly re = new Float64Array(LoudnessGate.N)
  private readonly im = new Float64Array(LoudnessGate.N)
  private readonly power = new Float64Array(LoudnessGate.N / 2 + 1)
  private readonly white = new Float64Array(LoudnessGate.N / 2 + 1)
  private readonly scratch = new Float64Array(LoudnessGate.N / 2 + 1)

  private conf = 0
  private noise = Infinity
  private amp = 0
  private floor = 0.01
  private readonly peaks = new Float64Array(5)
  private count = 0

  private spectral(frame: ArrayLike<number>): number {
    const N = LoudnessGate.N
    const off = frame.length - N
    let any = false
    for (let i = 0; i < N; i++) {
      const v = frame[off + i] ?? 0
      if (v !== 0) any = true
      this.re[i] = v * this.window[i]
      this.im[i] = 0
    }
    if (!any) return 0
    this.fft.transform(this.re, this.im)
    const half = N / 2
    for (let k = 0; k <= half; k++) {
      const m = (2 * Math.hypot(this.re[k], this.im[k])) / N
      this.power[k] = m * m
    }
    this.power[0] = (this.re[0] / N) ** 2
    this.power[half] = (this.re[half] / N) ** 2

    const w = whiten(this.power, this.white, this.scratch)
    let top = 0
    let sum = 0
    for (let k = 1; k < w.length; k++) {
      if (w[k] > top) top = w[k]
      sum += w[k]
    }
    if (top === 0) return 0
    this.noise = Math.min(this.noise, Math.sqrt(sum / w.length))
    const ratio = Math.sqrt(top) / this.noise
    return Math.max(1 - Math.pow(LoudnessGate.G, ratio - 50), 0)
  }

  private amplitude(buffer: ArrayLike<number>, chunkLength: number): number {
    let peak = 0
    for (let i = Math.max(0, buffer.length - chunkLength); i < buffer.length; i++) {
      const v = Math.abs(buffer[i])
      if (v > peak) peak = v
    }
    if (peak > 0) {
      this.peaks[this.count % 5] = peak
      this.count++
      if (this.count >= 5) {
        this.floor = Math.min(this.floor, Math.max(...this.peaks))
        const f2 = this.floor * 2
        const d = Math.max(0, (peak - f2) / (1 - f2))
        const target = d <= 0 ? 0 : d >= 1 ? 1 : Math.pow(Math.sin((d * Math.PI) / 2), LoudnessGate.E)
        const k = target > this.amp ? 0.8 : 0.5
        this.amp += (target - this.amp) * k
      }
    }
    return this.amp
  }

  /**
   * Level 0..1 for one analysis step. The spectral part reads the newest 1024
   * samples of `buffer`; the amplitude part reads the newest `chunkLength`
   * samples (one chunk, `sampleRate / fps`).
   */
  level(buffer: ArrayLike<number>, chunkLength = buffer.length): number {
    const c = this.spectral(buffer)
    this.conf = c > this.conf ? c : this.conf + (c - this.conf) * 0.35
    return Math.min(this.conf, this.amplitude(buffer, chunkLength))
  }
}

export class PitchSmoother {
  private readonly buf: Float64Array

  constructor(fps = 30) {
    this.buf = new Float64Array(Math.max(1, Math.round(fps * 0.3))).fill(NaN)
  }

  get length(): number {
    return this.buf.length
  }

  /** Newest first. Push NaN when there is no reading. */
  push(semitone: number): void {
    this.buf.copyWithin(1, 0, this.buf.length - 1)
    this.buf[0] = semitone
  }

  clear(): void {
    this.buf.fill(NaN)
  }

  /** Smoothed pitch in semitones, or NaN while the window is unfilled or unsteady. */
  value(): number {
    let count = 0
    let min = Infinity
    let max = -Infinity
    for (const x of this.buf) {
      if (Number.isNaN(x)) continue
      count++
      if (x < min) min = x
      if (x > max) max = x
    }
    if (count === 0 || count / this.buf.length < 0.9 || max - min > 0.5) return NaN
    let num = 0
    let den = 0
    let w = 1
    for (const x of this.buf) {
      if (Number.isNaN(x)) continue
      num += x * w
      den += w
      w *= 0.7
    }
    return num / den
  }
}
