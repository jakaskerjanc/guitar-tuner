/**
 * Non-reactive channel from the analysis loop to the canvases, which animate at
 * display rate and should not go through Vue's reactivity.
 */
export const live = {
  /** Increments with every analysis step. */
  seq: 0,
  /** Seconds (performance clock) of the latest step. */
  t: 0,
  /** Needle position in [-1, 1] of full scale, NaN when there is no pitch. */
  pos: NaN,
  /** Pointer pinned to the centre (confirmed and still in tune). */
  locked: false,
  /** A note is active (dots lit at full strength). */
  active: false,
  /** In-tune hold progress 0..1. */
  progress: 0,
  /** Performance-clock seconds of the last confirmation, or -Infinity. */
  burstAt: -Infinity,
  /** Frequency the waveform is sliced to, Hz. */
  periodHz: 110,
  /** Waveform colour key. */
  side: 'none' as 'none' | 'flat' | 'sharp' | 'in',
  analyser: null as AnalyserNode | null,
}
