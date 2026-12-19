/**
 * The dot-row needle, DOM-free. A row of dots, two at the centre; each dot has a
 * pointer level and a zone level, eased per 60 Hz tick (rise 30% of the gap,
 * fall 10%, snap within 0.03). A dot is a circle until its level passes
 * `ratio`, then stretches into a round-capped vertical bar up to full height.
 *
 * - Pointer: about one dot wide with a one-dot soft edge; it fills the sweep
 *   between the previous and the current position, so fast moves leave no gaps.
 * - Zone: fills outward from the centre with the in-tune progress.
 * - Burst: on confirmation, bars spread from the centre to the edges.
 */

export type RGBA = readonly [number, number, number, number]

export interface NeedlePalette {
  inTune: RGBA
  flat: RGBA
  sharp: RGBA
  idle: RGBA
}

const lerp = (a: RGBA, b: RGBA, t: number): RGBA => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
  a[3] + (b[3] - a[3]) * t,
]

export interface Dot {
  /** -1 flat side, 0 centre pair, 1 sharp side. */
  side: -1 | 0 | 1
  /** Eased pointer level and its target. */
  ptr: number
  ptrTarget: number
  /** Eased zone level and its target. */
  zone: number
  zoneTarget: number
}

export function ease(cur: number, target: number): number {
  const diff = target - cur
  if (Math.abs(diff) <= 0.03) return target
  return cur + diff * (target < cur ? 0.1 : 0.3)
}

/** Dot count for a view: 20 on a phone, more on wide views, always even. */
export function dotCount(width: number, height: number): number {
  const d = width / 29.5
  const h5 = height / 5
  if (d <= h5) return 20
  let n = Math.ceil((width / h5 + 0.5) / 1.5)
  if (n % 2) n++
  return n
}

export class NeedleModel {
  readonly n: number
  /** Level at which a dot starts stretching into a bar. */
  readonly ratio: number
  readonly dots: Dot[]
  active = false

  /** Pointer position in [-1, 1] now and on the previous tick; NaN when there is no pitch. */
  private d = NaN
  private prevD = NaN
  private pos = NaN
  private target = NaN
  private vel = NaN
  private lastT = 0

  constructor(width: number, height: number) {
    this.n = dotCount(width, height)
    const dotW = width / (1.5 * this.n - 0.5)
    this.ratio = (dotW * Math.PI) / ((height - dotW) * 4 + dotW * Math.PI)
    this.dots = Array.from({ length: this.n }, (_, i) => ({
      side: this.sideOf(i),
      ptr: 0,
      ptrTarget: 0,
      zone: 0,
      zoneTarget: 0,
    }))
  }

  private sideOf(i: number): -1 | 0 | 1 {
    const c = (this.n - 1) / 2
    return i < c - 0.5 ? -1 : i > c + 0.5 ? 1 : 0
  }

  get hasPitch(): boolean {
    return !Number.isNaN(this.d)
  }

  /**
   * A new reading: position in [-1, 1] (full scale), or NaN for none.
   * `locked` pins the pointer to the centre (confirmed in tune).
   */
  submit(pos: number, nowSec: number, locked: boolean): void {
    if (locked) {
      this.pos = this.target = 0
      this.vel = 0
      this.lastT = nowSec
      return
    }
    if (Number.isNaN(pos)) {
      this.pos = this.target = this.vel = NaN
      this.lastT = 0
      return
    }
    const p = Math.max(-1, Math.min(1, pos))
    if (Number.isNaN(this.pos) || this.lastT === 0) {
      this.pos = this.target = p
      this.vel = NaN
    } else {
      this.target = p
      // move toward the new reading over one analysis interval, in 60 Hz ticks
      const ticks = Math.max(1, (nowSec - this.lastT) * 60)
      this.vel = (p - this.pos) / ticks
    }
    this.lastT = nowSec
  }

  private coord(f: number): number {
    const h = this.n / 2
    return f <= -1 ? -h : f >= 1 ? h : f * h
  }

  /** One 60 Hz tick. `progress` 0..1 fills the zone; `burst` 0..1 spreads bars. Returns true while anything is lit. */
  tick(progress: number, burst: number): boolean {
    if (!Number.isNaN(this.pos) && !Number.isNaN(this.vel)) {
      this.pos = this.vel < 0 ? Math.max(this.target, this.pos + this.vel) : Math.min(this.target, this.pos + this.vel)
    }
    this.d = this.pos
    this.assign(burst > 0 ? 1 : progress, burst)
    let any = false
    for (const dot of this.dots) {
      dot.zone = ease(dot.zone, dot.zoneTarget)
      dot.ptr = ease(dot.ptr, dot.ptrTarget)
      if (dot.ptr > 0 || dot.zone > 0 || dot.ptrTarget > 0 || dot.zoneTarget > 0) any = true
    }
    return any
  }

  private assign(fill: number, burst: number): void {
    const c = (this.n - 1) / 2
    const hasPitch = this.hasPitch
    if (burst > 0) {
      this.dots.forEach((dot, i) => {
        const x = Math.abs(i - c) - burst * c
        dot.ptrTarget = dot.side === 0 ? 1 : 0
        dot.zoneTarget = x < 0 ? 1 : x < 1 ? 1 - x : 0
      })
    } else {
      let lo = 0
      let hi = 0
      if (hasPitch) {
        const prev = Number.isNaN(this.prevD) ? this.d : this.prevD
        lo = this.coord(Math.min(prev, this.d))
        hi = this.coord(Math.max(prev, this.d))
      }
      const zoneLevel = this.ratio * 0.7
      this.dots.forEach((dot, i) => {
        const x = i - c
        let p = 0
        if (hasPitch && !(x < lo - 1.5 || x >= hi + 1.5)) {
          if (x < lo - 0.5) p = Math.max(0, 1 - (lo - 0.5 - x))
          else if (hi + 0.5 < x) p = Math.max(0, 1 - (x - (hi + 0.5)))
          else p = 1
        }
        let z = 0
        if (fill > 0) {
          if (dot.side === 0) z = 1
          else {
            const a = Math.abs(x) - fill * c
            z = a < 0 ? zoneLevel : a < 1 ? (1 - a) * zoneLevel : 0
          }
        }
        dot.ptrTarget = p
        dot.zoneTarget = z
      })
    }
    this.prevD = this.d
  }

  /**
   * Colour of a dot for the current frame. Pointer dots blend toward flat or
   * sharp by side, or toward the in-tune colour while the reading is in tune.
   */
  color(dot: Dot, pal: NeedlePalette, hasPitch: boolean, inTune = false): RGBA {
    const dimIdle: RGBA = [pal.idle[0], pal.idle[1], pal.idle[2], pal.idle[3] * 0.5]
    if (!this.active) return dot.side === 0 ? lerp(dimIdle, pal.inTune, 0.25) : dimIdle
    if (dot.zone > dot.ptr) return lerp(pal.idle, pal.inTune, Math.min(1, dot.zone / this.ratio))
    if (hasPitch) {
      if (dot.side === 0) return pal.inTune
      const toward = inTune ? pal.inTune : dot.side < 0 ? pal.flat : pal.sharp
      return dot.ptr > 0 ? lerp(pal.idle, toward, Math.min(1, dot.ptr / this.ratio)) : pal.idle
    }
    return dot.side === 0 ? pal.inTune : pal.idle
  }

  /** Visible level of a dot: 0..ratio is a circle, above that a growing bar. */
  level(dot: Dot): number {
    return Math.max(dot.ptr, dot.zone)
  }
}
