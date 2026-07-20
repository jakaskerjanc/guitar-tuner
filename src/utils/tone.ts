/** Play a short reference tone at the given frequency (for tapping a string). */
export function playTone(freq: number): void {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = freq
    g.gain.value = 0.0001
    osc.connect(g)
    g.connect(ctx.destination)
    const t = ctx.currentTime
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3)
    osc.start(t)
    osc.stop(t + 1.35)
    osc.onended = () => ctx.close()
  } catch {
    /* ignore — audio playback is best-effort */
  }
}
