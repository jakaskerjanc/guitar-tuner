/**
 * YIN pitch detection algorithm.
 * Reference: de Cheveigné & Kawahara (2002), "YIN, a fundamental frequency estimator"
 *
 * @param buffer  Float32Array of audio samples
 * @param sampleRate  Audio sample rate in Hz
 * @param threshold  YIN threshold (0.10–0.15 recommended)
 * @returns detected frequency in Hz, or -1 if not found
 */
export function yin(buffer: Float32Array, sampleRate: number, threshold = 0.12): number {
  const N = buffer.length
  const halfN = Math.floor(N / 2)

  // Step 1 & 2: Difference function
  const diff = new Float32Array(halfN)
  for (let tau = 1; tau < halfN; tau++) {
    let sum = 0
    for (let i = 0; i < halfN; i++) {
      const delta = buffer[i] - buffer[i + tau]
      sum += delta * delta
    }
    diff[tau] = sum
  }

  // Step 3: Cumulative mean normalized difference function
  const cmndf = new Float32Array(halfN)
  cmndf[0] = 1
  let runningSum = 0
  for (let tau = 1; tau < halfN; tau++) {
    runningSum += diff[tau]
    cmndf[tau] = runningSum === 0 ? 0 : diff[tau] * tau / runningSum
  }

  // Step 4: Absolute threshold — find first dip below threshold
  let tau = 2
  while (tau < halfN) {
    if (cmndf[tau] < threshold) {
      // Walk to local minimum
      while (tau + 1 < halfN && cmndf[tau + 1] < cmndf[tau]) {
        tau++
      }
      break
    }
    tau++
  }

  if (tau === halfN || cmndf[tau] >= threshold) {
    return -1
  }

  // Step 5: Parabolic interpolation for sub-sample accuracy
  const tauInterp = parabolicInterp(cmndf, tau)
  return sampleRate / tauInterp
}

function parabolicInterp(array: Float32Array, tau: number): number {
  if (tau <= 0 || tau >= array.length - 1) return tau
  const s0 = array[tau - 1]
  const s1 = array[tau]
  const s2 = array[tau + 1]
  const denom = 2 * (2 * s1 - s2 - s0)
  if (denom === 0) return tau
  return tau + (s2 - s0) / denom
}
