/** "Capo 2" for a positive shift, "Down 2" for a negative one, "Off" for none. */
export function shiftLabel(shift: number): string {
  if (shift > 0) return `Capo ${shift}`
  if (shift < 0) return `Down ${-shift}`
  return 'Off'
}

/** Signed cents: one decimal under 10, whole numbers above; "+0.0" style with a real minus sign. */
export function centsLabel(cents: number): string {
  const a = Math.abs(cents)
  const body = a < 10 ? a.toFixed(1) : Math.round(a).toString()
  if (body === '0.0') return '0.0'
  return (cents < 0 ? '−' : '+') + body
}

/** Hz with one decimal under 1000. */
export function hzLabel(hz: number): string {
  return hz < 1000 ? hz.toFixed(1) : Math.round(hz).toString()
}
