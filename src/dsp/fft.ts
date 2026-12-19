/**
 * Iterative radix-2 FFT with precomputed twiddles and bit-reversal table.
 * One instance per transform size; `transform` works in place.
 */
export class FFT {
  readonly size: number
  private readonly cos: Float64Array
  private readonly sin: Float64Array
  private readonly rev: Uint32Array

  constructor(size: number) {
    if (size < 2 || (size & (size - 1)) !== 0) throw new Error(`FFT size must be a power of two, got ${size}`)
    this.size = size
    const half = size >> 1
    this.cos = new Float64Array(half)
    this.sin = new Float64Array(half)
    for (let i = 0; i < half; i++) {
      const a = (-2 * Math.PI * i) / size
      this.cos[i] = Math.cos(a)
      this.sin[i] = Math.sin(a)
    }
    this.rev = new Uint32Array(size)
    const bits = Math.log2(size)
    for (let i = 0; i < size; i++) {
      let r = 0
      for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b)
      this.rev[i] = r
    }
  }

  transform(re: Float64Array, im: Float64Array): void {
    const n = this.size
    for (let i = 0; i < n; i++) {
      const j = this.rev[i]
      if (i < j) {
        let t = re[i]
        re[i] = re[j]
        re[j] = t
        t = im[i]
        im[i] = im[j]
        im[j] = t
      }
    }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1
      const step = n / size
      for (let start = 0; start < n; start += size) {
        for (let k = 0; k < half; k++) {
          const wr = this.cos[k * step]
          const wi = this.sin[k * step]
          const a = start + k
          const b = a + half
          const tr = re[b] * wr - im[b] * wi
          const ti = re[b] * wi + im[b] * wr
          re[b] = re[a] - tr
          im[b] = im[a] - ti
          re[a] += tr
          im[a] += ti
        }
      }
    }
  }
}

export function nextPow2(x: number): number {
  return 1 << Math.max(1, Math.ceil(Math.log2(x)))
}

export function hamming(n: number): Float64Array {
  const w = new Float64Array(n)
  for (let i = 0; i < n; i++) w[i] = 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / n)
  return w
}

/**
 * Spectral whitening: sqrt, subtract the 7-bin moving mean (edges mirrored),
 * clip at zero, square. Writes into `out`; `scratch` holds the sqrt values.
 */
export function whiten(mag: Float64Array, out: Float64Array, scratch: Float64Array): Float64Array {
  const n = mag.length
  for (let i = 0; i < n; i++) scratch[i] = Math.sqrt(mag[i])
  for (let i = 0; i < n; i++) {
    let s = 0
    for (let k = i - 3; k <= i + 3; k++) {
      let j = k < 0 ? -k : k
      if (j >= n) j = 2 * n - 2 - j
      s += scratch[j]
    }
    const d = scratch[i] - s / 7
    out[i] = d > 0 ? d * d : 0
  }
  return out
}
