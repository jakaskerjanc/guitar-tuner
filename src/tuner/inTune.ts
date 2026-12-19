/**
 * In-tune confirmation. A reading inside the tolerance must hold for 1000 ms
 * (350 ms with quick tune) before it counts as in tune; while it holds,
 * `progress` fills 0..1. Once confirmed, the state survives brief wobbles and
 * gaps for 1000 ms before it lets go.
 */

export type TuneSide = 'none' | 'flat' | 'sharp' | 'in'

export type InTuneEvent = 'confirmed' | 'drifted' | 'faded' | null

export const HOLD_MS = 1000
export const QUICK_HOLD_MS = 350

export function sideOf(cents: number | null, tolerance: number): TuneSide {
  if (cents == null || Number.isNaN(cents)) return 'none'
  if (Math.abs(cents) <= tolerance) return 'in'
  return cents < 0 ? 'flat' : 'sharp'
}

export class InTuneTracker {
  progress = 0
  confirmed = false
  /** Identity of the current target (string index or note); a change restarts the hold. */
  private key: string | null = null
  private inMs = 0
  private outMs = 0

  reset(): void {
    this.progress = 0
    this.confirmed = false
    this.key = null
    this.inMs = 0
    this.outMs = 0
  }

  update(side: TuneSide, key: string | null, dtMs: number, quick: boolean): InTuneEvent {
    if (side !== 'none' && key !== this.key) {
      this.reset()
      this.key = key
    }

    if (side === 'in') {
      this.outMs = 0
      if (!this.confirmed) {
        this.inMs += dtMs
        const need = quick ? QUICK_HOLD_MS : HOLD_MS
        this.progress = Math.min(1, this.inMs / need)
        if (this.inMs >= need) {
          this.confirmed = true
          this.progress = 1
          return 'confirmed'
        }
      }
      return null
    }

    this.inMs = 0
    if (!this.confirmed) {
      this.progress = 0
      return null
    }
    this.outMs += dtMs
    if (this.outMs >= HOLD_MS) {
      this.confirmed = false
      this.progress = 0
      this.outMs = 0
      return side === 'none' ? 'faded' : 'drifted'
    }
    return null
  }
}
