/** In-tune accent (green) used across the black-theme UI. */
export const ACCENT = 'oklch(0.80 0.20 150)'

/**
 * Colour for a cents offset on the black theme: green within tolerance,
 * shifting green -> amber -> red as it drifts to ±50.
 */
export function tuneColor(cents: number | null, tol: number): string {
  if (cents == null) return '#3a3d3a'
  if (Math.abs(cents) <= tol) return ACCENT
  const a = Math.min(1, Math.abs(cents) / 50)
  const hue = 150 - a * 122 // 150 green -> ~30 red
  return `oklch(0.80 0.185 ${hue})`
}

export function inTune(cents: number | null, tol: number): boolean {
  return cents != null && Math.abs(cents) <= tol
}

/** Signed cents -> readable label: '0', '+3', '−12', or '–' when absent. */
export function centsLabel(cents: number | null): string {
  if (cents == null) return '–'
  const r = Math.round(cents)
  if (r === 0) return '0'
  return (r > 0 ? '+' : '−') + Math.abs(r)
}
