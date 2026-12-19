import { describe, expect, it } from 'vitest'
import { CandidateTracker, PitchDetector, hzToSemitone, rangeForTuning } from './pitchDetector'
import { LoudnessGate, NoteState, PitchSmoother, failedState, nextState } from './signalGate'
import { TunerEngine } from './engine'
import { TUNINGS, matchString, tuningById } from '../music/tunings'

const SR = 44100

/** Deterministic noise in [-1, 1). */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return (s / 2 ** 32) * 2 - 1
  }
}

type Partials = Array<[number, number]>

function tone(f0: number, partials: Partials, n: number, detuneCents = 0, noise = 0, start = 0): Float64Array {
  const f = f0 * 2 ** (detuneCents / 1200)
  const r = rng(1)
  const out = new Float64Array(n)
  for (let t = 0; t < n; t++) {
    let v = 0
    for (const [k, a] of partials) v += a * Math.sin((2 * Math.PI * f * k * (t + start)) / SR)
    out[t] = v + noise * r()
  }
  return out
}

const GUITAR: Partials = [
  [1, 1.0],
  [2, 0.6],
  [3, 0.4],
  [4, 0.25],
  [5, 0.15],
  [6, 0.1],
]

const guitarRange = rangeForTuning(tuningById('Guitar6').pitches)

function detect(f0: number, partials: Partials, cents = 0, noise = 0) {
  const d = new PitchDetector({ sampleRate: SR, ...guitarRange, fps: 30 })
  const sig = tone(f0, partials, d.size * 2, cents, noise)
  let est: number | null = null
  for (let i = 0; i < 3; i++) est = d.process(sig.subarray(i * 1024, i * 1024 + d.size))
  return est
}

describe('PitchDetector', () => {
  const cases: Array<[string, number, Partials, number, number]> = [
    ['E2 open string', 82.41, GUITAR, 0, 0],
    ['A2', 110.0, GUITAR, 0, 0],
    ['D3 +20 cents sharp', 146.83, GUITAR, 20, 0],
    ['G3 -15 cents flat', 196.0, GUITAR, -15, 0],
    ['B3', 246.94, GUITAR, 0, 0],
    ['E4 + noise', 329.63, GUITAR, 0, 0.15],
    ['A2 missing fundamental', 110.0, GUITAR.slice(1), 0, 0],
    ['A4 sine only', 440.0, [[1, 1]], 0, 0],
  ]
  for (const [name, f0, parts, cents, noise] of cases) {
    it(`${name} within 3 cents`, () => {
      const est = detect(f0, parts, cents, noise)
      const truth = f0 * 2 ** (cents / 1200)
      expect(est).not.toBeNull()
      expect(Math.abs(1200 * Math.log2(est! / truth))).toBeLessThan(3)
    })
  }

  it('returns null on silence', () => {
    const d = new PitchDetector({ sampleRate: SR, ...guitarRange, fps: 30 })
    expect(d.process(new Float64Array(d.size))).toBeNull()
  })

  it('uses a 4096-sample window for guitar at 44.1 and 48 kHz', () => {
    expect(new PitchDetector({ sampleRate: 44100, ...guitarRange, fps: 30 }).size).toBe(4096)
    expect(new PitchDetector({ sampleRate: 48000, ...guitarRange, fps: 30 }).size).toBe(4096)
  })

  it('detects a low bass B0 with the bass range', () => {
    const range = rangeForTuning(tuningById('Bass5').pitches)
    const d = new PitchDetector({ sampleRate: 48000, ...range, fps: 30 })
    const f0 = 30.87
    const sig = new Float64Array(d.size * 2)
    for (let t = 0; t < sig.length; t++) {
      for (const [k, a] of GUITAR) sig[t] += a * Math.sin((2 * Math.PI * f0 * k * t) / 48000)
    }
    let est: number | null = null
    for (let i = 0; i < 4; i++) est = d.process(sig.subarray(i * 1600, i * 1600 + d.size))
    expect(est).not.toBeNull()
    expect(Math.abs(1200 * Math.log2(est! / f0))).toBeLessThan(3)
  })
})

describe('rangeForTuning', () => {
  it('spans 6 semitones below the lowest to 24 above the highest string', () => {
    expect(guitarRange.minHz).toBeCloseTo(58.27, 1)
    expect(guitarRange.maxHz).toBeCloseTo(1318.5, 0)
  })
  it('drops the floor for bass', () => {
    expect(rangeForTuning(tuningById('Bass4').pitches).minHz).toBeCloseTo(29.14, 1)
  })
  it('moves with shift', () => {
    const lo = rangeForTuning(tuningById('Guitar6').pitches, 2).minHz
    expect(lo / guitarRange.minHz).toBeCloseTo(2 ** (2 / 12), 9)
  })
})

describe('CandidateTracker', () => {
  it('highest current score wins with no history', () => {
    const tr = new CandidateTracker(30)
    expect(
      tr.choose(
        20,
        new Map([
          [1, 1.0],
          [2, 1.02],
        ]),
      ),
    ).toBe(2)
  })
  it('a persistent candidate wins a tie', () => {
    const tr = new CandidateTracker(30)
    for (let i = 0; i < 3; i++) {
      tr.choose(
        20,
        new Map([
          [1, 1.0],
          [2, 1.04],
        ]),
      )
      tr.pushEmpty()
    }
    expect(
      tr.choose(
        20,
        new Map([
          [1, 1.0],
          [2, 1.0],
        ]),
      ),
    ).toBe(2)
  })
  it('all-zero scores choose nothing', () => {
    expect(new CandidateTracker(30).choose(20, new Map([[1, 0]]))).toBeNull()
  })
})

// ---- loudness gate ---------------------------------------------------------
const FPS = 30
const HOP = Math.floor(SR / FPS)

function runGate(gate: LoudnessGate, segments: Array<[number, number, number]>): number[] {
  const r = rng(7)
  const out: number[] = []
  let n0 = 0
  let buf: number[] = []
  const f0 = 110
  for (const [frames, amp, noise] of segments) {
    for (let f = 0; f < frames; f++) {
      for (let i = 0; i < HOP; i++) {
        const t = n0 + i
        buf.push(
          amp * (Math.sin((2 * Math.PI * f0 * t) / SR) + 0.5 * Math.sin((2 * Math.PI * 2 * f0 * t) / SR)) +
            noise * (r() * 0.5),
        )
      }
      n0 += HOP
      buf = buf.slice(-4096)
      out.push(gate.level(buf, HOP))
    }
  }
  return out
}

describe('LoudnessGate', () => {
  it('silence gives level 0', () => {
    expect(Math.max(...runGate(new LoudnessGate(), [[30, 0, 0]]))).toBe(0)
  })
  it('stays low on noise and rises on a clear tone', () => {
    const lv = runGate(new LoudnessGate(), [
      [40, 0, 0.002],
      [40, 0.4, 0.002],
    ])
    expect(Math.max(...lv.slice(0, 40))).toBeLessThan(0.2)
    expect(lv[lv.length - 1]).toBeGreaterThan(0.9)
  })
  it('falls gradually after the tone stops', () => {
    const lv = runGate(new LoudnessGate(), [
      [40, 0, 0.002],
      [40, 0.4, 0.002],
      [40, 0, 0.002],
    ])
    const peak = lv[79]
    expect(lv[lv.length - 1]).toBeLessThan(0.2 * peak)
    const half = lv.slice(80).findIndex((v) => v < peak * 0.5)
    expect(half).toBeGreaterThan(0)
  })
  it('needs a quieter moment first: a tone from frame 0 stays at 0', () => {
    expect(Math.max(...runGate(new LoudnessGate(), [[60, 0.4, 0]]))).toBe(0)
  })
})

describe('note state', () => {
  it('idles at level 0, starts on any level, sustains, and releases only on a failed search', () => {
    expect(nextState(NoteState.Idle, 0)).toBe(NoteState.Idle)
    let s = nextState(NoteState.Idle, 0.3)
    expect(s).toBe(NoteState.Onset)
    s = nextState(s, 0.3)
    expect(s).toBe(NoteState.Sustained)
    expect(nextState(s, 0)).toBe(NoteState.Sustained)
    expect(failedState(NoteState.Sustained)).toBe(NoteState.Release)
    expect(failedState(NoteState.Onset)).toBe(NoteState.Idle)
    expect(nextState(NoteState.Release, 0.2)).toBe(NoteState.Onset)
  })
})

describe('PitchSmoother', () => {
  it('returns a steady pitch', () => {
    const sm = new PitchSmoother(FPS)
    for (let i = 0; i < 9; i++) sm.push(45)
    expect(sm.value()).toBeCloseTo(45, 9)
  })
  it('gives nothing until the window is full', () => {
    const sm = new PitchSmoother(FPS)
    for (let i = 0; i < 8; i++) sm.push(45)
    expect(sm.value()).toBeNaN()
  })
  it('gives nothing when the spread exceeds half a semitone', () => {
    const sm = new PitchSmoother(FPS)
    for (const v of [45, 45, 45, 45, 46, 46, 46, 46, 46]) sm.push(v)
    expect(sm.value()).toBeNaN()
  })
  it('weights the newest reading 1 with 0.7 decay', () => {
    const sm = new PitchSmoother(FPS)
    for (const v of [45, 45, 45, 45, 45, 45, 45, 45, 45.3]) sm.push(v)
    const den = (1 - 0.7 ** 9) / 0.3
    expect(sm.value()).toBeCloseTo(45 + 0.3 / den, 4)
  })
  it('uses a 3-frame window at 10 fps', () => {
    const sm = new PitchSmoother(10)
    expect(sm.length).toBe(3)
  })
  it('maps A4 to semitone 57', () => {
    expect(hzToSemitone(440, 440)).toBeCloseTo(57, 9)
    expect(hzToSemitone(220, 440)).toBeCloseTo(45, 9)
  })
})

describe('TunerEngine', () => {
  it('reports a steady A2 after room noise', () => {
    const range = rangeForTuning(tuningById('Guitar6').pitches)
    const eng = new TunerEngine({ sampleRate: SR, fps: FPS, a4: 440, ...range })
    const total = HOP * 70 + eng.windowSize
    const r = rng(3)
    const sig = new Float64Array(total)
    for (let t = 0; t < total; t++) {
      const on = t > HOP * 20 + eng.windowSize
      let v = 0.002 * r()
      if (on) for (const [k, a] of GUITAR) v += 0.3 * a * Math.sin((2 * Math.PI * 110 * 2 ** (7 / 1200) * k * t) / SR)
      sig[t] = v
    }
    let last = NaN
    for (let end = eng.windowSize; end <= total; end += HOP) {
      last = eng.process(sig.subarray(end - eng.windowSize, end)).semitone
    }
    expect(last).not.toBeNaN()
    expect((last - 33) * 100).toBeCloseTo(7, 0)
  })
})

describe('tunings', () => {
  it('has the 23 presets', () => {
    expect(TUNINGS).toHaveLength(23)
  })
  it('matches strings by midpoint, capped 2.5 semitones above', () => {
    const g = tuningById('Guitar6')
    expect(matchString(g, 28.2)).toBe(0)
    expect(matchString(g, 30.4)).toBe(0)
    expect(matchString(g, 30.6)).toBe(1)
    expect(matchString(g, 20)).toBe(0)
    expect(matchString(g, 54.4)).toBe(5)
    expect(matchString(g, 54.6)).toBeNull()
    expect(matchString(g, 30.4 + 2, 2)).toBe(0)
  })
})
