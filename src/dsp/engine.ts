/**
 * One analysis step per audio chunk: loudness gate -> note state -> harmonic
 * pitch search (only while a note is active) -> stability-gated smoother.
 */
import { PitchDetector, hzToSemitone } from './pitchDetector'
import { LoudnessGate, NoteState, PitchSmoother, failedState, isActive, nextState } from './signalGate'

export interface EngineOptions {
  sampleRate: number
  fps: number
  minHz: number
  maxHz: number
  a4: number
}

export interface EngineFrame {
  level: number
  active: boolean
  /** Raw estimate of this frame, Hz. */
  hz: number | null
  /** Smoothed pitch in semitones from C0 (A4 = 57), NaN when there is no steady reading. */
  semitone: number
}

export class TunerEngine {
  readonly options: EngineOptions
  /** Samples the engine needs per step (the detector window). */
  readonly windowSize: number
  /** New samples per step. */
  readonly chunkSize: number
  private readonly gate = new LoudnessGate()
  private readonly detector: PitchDetector
  private readonly smoother: PitchSmoother
  private state: NoteState = NoteState.Idle

  constructor(options: EngineOptions) {
    this.options = options
    this.detector = new PitchDetector(options)
    this.smoother = new PitchSmoother(options.fps)
    this.windowSize = Math.max(this.detector.size, LoudnessGate.N)
    this.chunkSize = Math.round(options.sampleRate / options.fps)
  }

  /** `buffer` holds the newest samples at its end; at least `windowSize` of them. */
  process(buffer: ArrayLike<number>): EngineFrame {
    const level = this.gate.level(buffer, this.chunkSize)
    this.state = nextState(this.state, level)
    let hz: number | null = null
    if (isActive(this.state)) {
      hz = this.detector.process(buffer)
      if (hz == null || !Number.isFinite(hz)) {
        hz = null
        this.state = failedState(this.state)
      }
    }
    this.smoother.push(hz == null ? NaN : hzToSemitone(hz, this.options.a4))
    return { level, active: isActive(this.state), hz, semitone: this.smoother.value() }
  }
}
