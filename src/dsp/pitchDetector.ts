/**
 * Harmonic-comb pitch detector.
 *
 * Per analysis frame of N samples (N = next power of two >= 3 * sampleRate / minHz):
 *  1. peak-normalise to 0.1, Hamming window, FFT, amplitude = 2|X|/N
 *  2. exponential smoothing across frames (coefficient 0.7)
 *  3. weight: high-pass 1 - 2^(-f/160) and a gentle tilt 10^(-1.2 f / 20000)
 *  4. whiten: sqrt, minus the 7-bin local mean, clip at zero, square
 *  5. strongest peak P of the whitened spectrum
 *  6. for each harmonic number n, assume P is the n-th partial of a fundamental
 *     P/n and score the partials k = 1..30 found near k * P/n
 *  7. a short-memory tracker picks among the 10 best candidates
 *  8. the chosen candidate's partials give a power-weighted mean of (freq / k)
 *
 * The harmonic search refines whitened peaks with a parabola in the square-root
 * domain, which stays finite on the zero-clipped bins the whitening produces;
 * the final estimate refines the smoothed spectrum with the window's own
 * peak-shape table.
 */
import { FFT, hamming, nextPow2, whiten } from './fft'

const MAX_PARTIALS = 30
const COMPRESS = 1e4
const LOG_COMPRESS = Math.log(COMPRESS)

/** Semitones from C0 (A4 = 57). */
export function hzToSemitone(f: number, a4: number): number {
  return 12 * Math.log2(f / a4) + 57
}

export function semitoneToHz(s: number, a4: number): number {
  return a4 * Math.pow(2, (s - 57) / 12)
}

/**
 * Detection range for a tuning, as semitones from C0: six semitones below the
 * lowest string to two octaves above the highest.
 */
export function rangeForTuning(pitches: readonly number[], shift = 0, a4 = 440): { minHz: number; maxHz: number } {
  const lo = Math.min(...pitches)
  const hi = Math.max(...pitches)
  return {
    minHz: semitoneToHz(lo + shift - 6, a4),
    maxHz: semitoneToHz(hi + shift + 24, a4),
  }
}

interface Candidate {
  n: number
  /** Fundamental in bin units. */
  bin: number
  score: number
}

/**
 * Recency-weighted agreement of candidates across recent frames. Keeps the last
 * round(0.7 * fps) frames, each with its 10 best candidates. An empty frame is
 * pushed after every real one, so real frames sit at even ages and the previous
 * real frame is worth about 4% of the current one: a small tie-break toward a
 * candidate that persisted.
 */
export class CandidateTracker {
  static readonly TOP = 10
  private readonly cap: number
  private frames: Candidate[][] = []
  private seen = 0
  private readonly ratio = Math.pow(2, 1 / 24) // ±50 cents

  constructor(fps = 30) {
    this.cap = Math.max(2, Math.round(0.7 * fps))
  }

  private push(row: Candidate[]): void {
    this.frames.unshift(row)
    if (this.frames.length > this.cap) this.frames.length = this.cap
    this.seen++
  }

  pushEmpty(): void {
    this.push([])
  }

  /** `scores` maps harmonic number to score. Returns the chosen harmonic number, or null. */
  choose(peakBin: number, scores: ReadonlyMap<number, number>): number | null {
    const row: Candidate[] = []
    const ns = [...scores.keys()].sort((a, b) => a - b)
    for (const n of ns) {
      const cand: Candidate = { n, bin: peakBin / n, score: scores.get(n)! }
      let pos = row.findIndex((c) => cand.score > c.score)
      if (pos < 0) pos = row.length
      if (pos < CandidateTracker.TOP) {
        row.splice(pos, 0, cand)
        if (row.length > CandidateTracker.TOP) row.length = CandidateTracker.TOP
      }
    }
    this.push(row)

    let bestN: number | null = null
    let best = 0
    const depth = Math.min(this.cap, this.seen)
    for (const c of this.frames[0]) {
      const lo = c.bin / this.ratio - 0.5
      const hi = c.bin * this.ratio + 0.5
      let num = 0
      let den = 0
      let w = 1
      for (let age = 0; age < depth; age++) {
        w *= 0.2
        den += w
        const frame = this.frames[age]
        if (!frame) continue
        for (const o of frame) {
          if (o.bin > lo && o.bin < hi) {
            num += o.score * w
            break
          }
        }
      }
      const v = num / den
      if (v > best) {
        best = v
        bestN = c.n
      }
    }
    return bestN
  }
}

interface Peak {
  bin: number
  amp: number
}

/**
 * Peak-shape table for the Hamming window: for a pure sine at fractional bin
 * offset d in [-0.5, 0.5], r(d) = (c - a) / b from the magnitudes of the bins
 * below (a), at (b) and above (c) the peak. Built once from a windowed-sine
 * sweep and inverted by linear interpolation; it is exact for an isolated
 * partial, where a parabola is biased by up to a few cents on low notes.
 */
const SHAPE_STEPS = 101
const SHAPE_R = new Float64Array(SHAPE_STEPS)
const SHAPE_GAIN = new Float64Array(SHAPE_STEPS)
;(() => {
  const n = 256
  const center = 64
  const fft = new FFT(n)
  const win = hamming(n)
  const re = new Float64Array(n)
  const im = new Float64Array(n)
  let peak0 = 0
  const mags: Array<[number, number, number]> = []
  for (let s = 0; s < SHAPE_STEPS; s++) {
    const d = -0.5 + s / (SHAPE_STEPS - 1)
    for (let i = 0; i < n; i++) {
      re[i] = Math.sin((2 * Math.PI * (center + d) * i) / n) * win[i]
      im[i] = 0
    }
    fft.transform(re, im)
    const m = (k: number) => Math.hypot(re[k], im[k])
    mags.push([m(center - 1), m(center), m(center + 1)])
    if (s === (SHAPE_STEPS - 1) / 2) peak0 = m(center)
  }
  mags.forEach(([a, b, c], s) => {
    SHAPE_R[s] = (c - a) / b
    SHAPE_GAIN[s] = peak0 / b
  })
})()

/** Fractional offset and amplitude gain for a measured (a, b, c) triple, or null. */
function shapeOffset(a: number, b: number, c: number): { off: number; gain: number } | null {
  const r = (c - a) / b
  if (!(r >= SHAPE_R[0] && r <= SHAPE_R[SHAPE_STEPS - 1])) return null
  let lo = 0
  let hi = SHAPE_STEPS - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (SHAPE_R[mid] <= r) lo = mid
    else hi = mid
  }
  const t = (r - SHAPE_R[lo]) / (SHAPE_R[hi] - SHAPE_R[lo] || 1)
  const step = 1 / (SHAPE_STEPS - 1)
  return {
    off: -0.5 + (lo + t) * step,
    gain: SHAPE_GAIN[lo] + (SHAPE_GAIN[hi] - SHAPE_GAIN[lo]) * t,
  }
}

export interface DetectorOptions {
  sampleRate: number
  minHz: number
  maxHz: number
  fps: number
}

export class PitchDetector {
  readonly sampleRate: number
  readonly minHz: number
  readonly maxHz: number
  /** Analysis window length in samples. */
  readonly size: number
  private readonly bins: number
  private readonly binHz: number
  private readonly fft: FFT
  private readonly window: Float64Array
  private readonly weight: Float64Array
  private readonly smooth: Float64Array
  private readonly re: Float64Array
  private readonly im: Float64Array
  private readonly weighted: Float64Array
  private readonly white: Float64Array
  private readonly scratch: Float64Array
  private readonly tracker: CandidateTracker

  constructor({ sampleRate, minHz, maxHz, fps }: DetectorOptions) {
    this.sampleRate = sampleRate
    this.minHz = minHz
    this.maxHz = maxHz
    this.size = nextPow2((3 * sampleRate) / minHz)
    this.bins = this.size / 2 + 1
    this.binHz = sampleRate / this.size
    this.fft = new FFT(this.size)
    this.window = hamming(this.size)
    this.smooth = new Float64Array(this.bins)
    this.re = new Float64Array(this.size)
    this.im = new Float64Array(this.size)
    this.weighted = new Float64Array(this.bins)
    this.white = new Float64Array(this.bins)
    this.scratch = new Float64Array(this.bins)
    this.tracker = new CandidateTracker(fps)

    this.weight = new Float64Array(this.bins)
    const d3 = 160 / (sampleRate / 2)
    const tilt = Math.pow(10, (-1.2 * this.binHz) / 20000)
    for (let i = 0; i < this.bins; i++) {
      this.weight[i] = (1 - Math.pow(2, -(i / this.bins) / d3)) * Math.pow(tilt, i)
    }
  }

  /** Amplitude spectrum of the last `size` samples, written into `out`. */
  private spectrum(frame: ArrayLike<number>, out: Float64Array): void {
    const n = this.size
    const off = frame.length - n
    let peak = 0
    for (let i = 0; i < n; i++) {
      const v = Math.abs(frame[off + i] ?? 0)
      if (v > peak) peak = v
    }
    const g = 0.1 / (peak || 1)
    for (let i = 0; i < n; i++) {
      this.re[i] = (frame[off + i] ?? 0) * g * this.window[i]
      this.im[i] = 0
    }
    this.fft.transform(this.re, this.im)
    for (let i = 0; i < this.bins; i++) out[i] = (2 * Math.hypot(this.re[i], this.im[i])) / n
    out[0] *= 0.5
    out[this.bins - 1] *= 0.5
  }

  private static interp(spec: Float64Array, i: number): Peak | null {
    if (i <= 0 || i >= spec.length - 1) return null
    const a = Math.sqrt(Math.max(spec[i - 1], 0))
    const b = Math.sqrt(Math.max(spec[i], 0))
    const c = Math.sqrt(Math.max(spec[i + 1], 0))
    if (b <= 0 || a > b || c > b) return null
    const den = a - 2 * b + c
    const off = den === 0 ? 0 : (0.5 * (a - c)) / den
    const h = b - 0.25 * (a - c) * off
    return { bin: i + off, amp: h * h }
  }

  /** Peak refinement on an amplitude spectrum using the window's own peak shape. */
  private static shapePeak(spec: Float64Array, center: number): Peak | null {
    const lo = Math.max(1, center - 1)
    const hi = Math.min(spec.length - 2, center + 1)
    if (hi < lo) return null
    let i = lo
    for (let k = lo + 1; k <= hi; k++) if (spec[k] > spec[i]) i = k
    const a = spec[i - 1]
    const b = spec[i]
    const c = spec[i + 1]
    if (b <= 0 || a > b || c > b) return null
    const s = shapeOffset(a, b, c)
    if (!s) return PitchDetector.interp(spec, i)
    const amp = b * s.gain
    return { bin: i + s.off, amp: amp * amp }
  }

  private static localPeak(spec: Float64Array, center: number): Peak | null {
    const lo = Math.max(1, center - 1)
    const hi = Math.min(spec.length - 2, center + 1)
    if (hi < lo) return null
    let best = lo
    for (let k = lo + 1; k <= hi; k++) if (spec[k] > spec[best]) best = k
    return PitchDetector.interp(spec, best)
  }

  /** Partials k = 1..30 of a fundamental at baseBin / nCand (bin units). */
  private partials(white: Float64Array, baseBin: number, nCand: number): Map<number, Peak> {
    const out = new Map<number, Peak>()
    const f0 = baseBin / nCand
    for (let k = 1; k <= MAX_PARTIALS; k++) {
      const exp = f0 * k
      if (exp > this.bins - 3) break
      // allowed inharmonic stretch: 0.04 cents * (k^2 - n^2), ±0.55 bin
      const stretch = Math.pow(2, ((k * k - nCand * nCand) * 0.04) / 1200)
      const lo = k >= nCand ? exp - 0.55 : exp * stretch - 0.55
      const hi = k <= nCand ? exp + 0.55 : exp * stretch + 0.55
      const hit = PitchDetector.localPeak(white, Math.round(exp))
      if (hit && hit.bin >= lo && hit.bin <= hi) out.set(k, hit)
    }
    return out
  }

  /** Log-compressed partial amplitudes; zero when the partials are too sparse. */
  private static score(partials: Map<number, Peak>, refAmp: number, nCand: number): number {
    const need = Math.min(nCand, MAX_PARTIALS) * 0.4
    let cover = 0
    let last = 0
    let score = 0
    const ks = [...partials.keys()].sort((a, b) => a - b)
    for (const k of ks) {
      const amp = partials.get(k)!.amp
      score += Math.pow(k, -0.25) * (Math.log((COMPRESS - 1) * amp + 1) / LOG_COMPRESS)
      if (amp >= refAmp * 0.02) {
        cover += 1 / (k - last)
        last = k
      }
    }
    return cover < need ? 0 : score
  }

  /** Estimate the fundamental of the last `size` samples of `frame`, in Hz, or null. */
  process(frame: ArrayLike<number>): number | null {
    const raw = this.weighted // reuse as scratch for the raw spectrum
    this.spectrum(frame, raw)
    for (let i = 0; i < this.bins; i++) {
      this.smooth[i] += (raw[i] - this.smooth[i]) * 0.3
      this.weighted[i] = this.smooth[i] * this.weight[i]
    }
    const white = whiten(this.weighted, this.white, this.scratch)

    const lo = 3
    const hi = Math.floor(this.bins - 1.5)
    let peakI = lo
    for (let k = lo + 1; k < hi; k++) if (white[k] > white[peakI]) peakI = k
    const top = PitchDetector.interp(white, peakI)
    if (!top || top.amp <= 0) {
      this.tracker.pushEmpty()
      return null
    }

    const nLo = Math.max(1, Math.ceil((top.bin * this.binHz) / this.maxHz))
    const nHi = Math.min(MAX_PARTIALS, Math.floor((top.bin * this.binHz) / this.minHz))
    const scores = new Map<number, number>()
    for (let n = nLo; n <= nHi; n++) {
      scores.set(n, PitchDetector.score(this.partials(white, top.bin, n), top.amp, n))
    }
    const bestN = this.tracker.choose(top.bin, scores)
    this.tracker.pushEmpty()
    if (bestN == null) return null

    // final estimate on the smoothed (un-whitened) spectrum, power-weighted
    const parts = this.partials(white, top.bin, bestN)
    let num = 0
    let den = 0
    for (const [k, p] of parts) {
      const hit = PitchDetector.shapePeak(this.smooth, Math.round(p.bin))
      if (hit) {
        const pw = hit.amp * hit.amp
        num += ((hit.bin * this.binHz) / k) * pw
        den += pw
      }
    }
    return den ? num / den : null
  }
}
