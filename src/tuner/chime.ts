/** A short two-note chime for a confirmed string, synthesised so nothing is downloaded. */
export function playChime(ctx: AudioContext): void {
  const t0 = ctx.currentTime + 0.01
  const out = ctx.createGain()
  out.gain.value = 0.16
  out.connect(ctx.destination)
  const notes: Array<[number, number]> = [
    [1318.5, 0],
    [1975.5, 0.085],
  ]
  for (const [freq, at] of notes) {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    g.gain.setValueAtTime(0.0001, t0 + at)
    g.gain.exponentialRampToValueAtTime(1, t0 + at + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + 0.42)
    osc.connect(g)
    g.connect(out)
    osc.start(t0 + at)
    osc.stop(t0 + at + 0.45)
  }
  setTimeout(() => out.disconnect(), 700)
}
