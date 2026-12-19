import type { NeedlePalette } from './needleModel'

/** Canvas colours; keep in step with the --flat/--sharp/--tune tokens in main.less. */
export const PALETTE: NeedlePalette = {
  flat: [0x4f, 0x6e, 0xff, 1],
  sharp: [0xff, 0x50, 0x50, 1],
  inTune: [0x33, 0xf0, 0x6e, 1],
  idle: [0xe4, 0xf2, 0xf2, 0.5],
}

export const css = (c: readonly number[]) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3].toFixed(3)})`
