---
name: Guitar Tuner
description: A row of lights on pure black that says flat, sharp or in tune from a metre away.
colors:
  ground: "#000"
  ink: "oklch(0.96 0.008 200)"
  ink-2: "oklch(0.74 0.012 200)"
  ink-3: "oklch(0.6 0.012 200)"
  line: "oklch(0.26 0.008 200)"
  raise: "oklch(0.16 0.006 200)"
  raise-2: "oklch(0.21 0.008 200)"
  sheet: "oklch(0.12 0.005 200)"
  flat-blue: "#4f6eff"
  sharp-red: "#ff5050"
  tune-green: "#33f06e"
  tune-ink: "#04230f"
  cue-cyan: "#35d2f4"
typography:
  note:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "128px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "\"tnum\""
  headline:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1
  body:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: "\"tnum\""
  readout:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    fontFeature: "\"tnum\""
  hint:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  label:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.08em"
rounded:
  radius: "12px"
  sheet: "20px"
  pill: "999px"
  circle: "50%"
spacing:
  hair: "4px"
  tight: "6px"
  sm: "8px"
  row: "10px"
  md: "14px"
  lg: "22px"
  col: "600px"
components:
  segment-slider:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "3px"
    height: "46px"
  segment-slider-thumb:
    backgroundColor: "{colors.raise-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  string-chip:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.circle}"
    size: "48px"
  string-chip-done:
    backgroundColor: "{colors.tune-green}"
    textColor: "{colors.tune-ink}"
  mic-button:
    backgroundColor: "{colors.cue-cyan}"
    textColor: "{colors.ground}"
    rounded: "{rounded.circle}"
    size: "112px"
  outline-pill:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  tuning-chip:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  stepper-button:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.circle}"
    size: "40px"
  toggle-switch:
    backgroundColor: "{colors.raise-2}"
    rounded: "{rounded.pill}"
    width: "44px"
    height: "26px"
  toggle-switch-on:
    backgroundColor: "{colors.cue-cyan}"
  sheet-panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "12px 22px 22px"
---

# Design System: Guitar Tuner

## Overview

**Creative North Star: "The Row of Lights"**

The tuner is a strip of lamps on a black panel, read from across a room. The needle is not a dial: it is a row of round dots that stretch into vertical bars where the pitch lands, with a green zone that fills outward from the two centre dots while the in-tune state is held, and a burst that sweeps the whole row green to confirm. Everything else on the screen exists to frame that row and the single huge note name beneath it.

Light is spent only where it carries meaning. The ground is pure black (#000, matching the PWA theme colour). Blue means flat, red means sharp, green means in tune, and a cool cyan marks the few controls that start or switch something on. Every other surface is a step of the same cool, near-neutral grey (hue 200), so a coloured pixel always says something. The screen has no cards, no shadows and no glass: controls are flat text and thin outline pills sitting directly on black.

The category's analogue gauge, glowing arc and glass card are refused. So is decoration of any kind on the reading surface: the needle canvas, the note and the flat/sharp wedges are the whole show.

**Key Characteristics:**
- Pure black ground; one cool grey family for ink, lines and raised fills.
- Three meaning colours (flat blue, sharp red, tune green) plus one control cue (cyan), never used decoratively.
- Archivo variable for everything, tabular figures for every number, weight 800 only for the note name.
- Flat outline pills and circles; no shadows, no cards, no gradients on the reading surface.
- Motion only on state change, with one exponential ease-out.

## Colors

A black panel with cool grey ink and four saturated signal lamps.

### Primary
- **Tune Green** (#33f06e): the in-tune state. Centre dots of the needle, the filling zone and burst, the note name when in tune, the tuned-string mark and the filled chip of a confirmed string, the tick on the current tuning, the waveform while in tune.
- **Tune Ink** (#04230f): text on a Tune Green fill (the confirmed string chip). Never used elsewhere.

### Secondary
- **Flat Blue** (#4f6eff): pitch below target. Pointer dots left of centre, the left wedge, the current string chip outline, the waveform while flat.
- **Sharp Red** (#ff5050): pitch above target. Pointer dots right of centre, the right wedge, the string chip outline when sharp, the waveform while sharp; also the blocked-microphone state of the mic button.

### Tertiary
- **Control Cue Cyan** (#35d2f4): affordance, not reading. The start mic button fill, the on state of toggles, the focus ring, the capo/shift badge (text plus a 45% cyan outline), text selection at 40%.

### Neutral
- **Ground** (#000): page, canvas and PWA background.
- **Sheet** (oklch(0.12 0.005 200)): the bottom sheet panel only, one step above black.
- **Raise** (oklch(0.16 0.006 200)): hover fill for top-bar buttons, tuning chips and list rows.
- **Raise 2** (oklch(0.21 0.008 200)): selected fill: segment-slider thumb, current tuning row, toggle track off, pressed stepper, busy mic.
- **Line** (oklch(0.26 0.008 200)): every 1px or 1.5px outline and divider; also the idle wedge stroke and the empty note placeholder.
- **Ink 3** (oklch(0.6 0.012 200)): labels, units, string numbers, hints, unselected segment text.
- **Ink 2** (oklch(0.74 0.012 200)): secondary text, idle icons, unlit string letters.
- **Ink** (oklch(0.96 0.008 200)): primary text and the note name.
- **Idle dot** (rgba(228,242,242,0.5) in `src/tuner/palette.ts`): unlit needle dots; halved again before the first pitch, 0.35 for the idle waveform.

### Named Rules
**The Lamp Rule.** Saturated colour appears only when it means flat, sharp, in tune, or "this control does something". If a coloured pixel does not answer one of those, it is grey.

**The Mirror Rule.** The canvas palette in `src/tuner/palette.ts` and the `--flat`, `--sharp`, `--tune` custom properties are the same values; change both or neither.

## Typography

**UI Font:** Archivo (self-hosted variable woff2, weights 100 to 900, latin and latin-ext subsets, `font-display: swap`), falling back to system-ui. One workhorse grotesque carries everything from 11px string numbers to the 156px note; hierarchy comes from size and weight, never from a second family. `font-variant-numeric: tabular-nums` is set on body so cents, hertz and calibration never jitter.

### Hierarchy
- **Note** (800, 128px; 96px under 700px tall; 156px from 720px wide; line-height 1; -0.03em): the detected note name only. Octave digit is 0.42em, weight 500, Ink 3. Sharps are an authored SVG glyph, because Archivo has no U+266F.
- **Headline** (700, 22px, -0.015em, balanced wrap): the start panel title.
- **Title** (600, 17px, line-height 1): top-bar values (A4 value, tuning name), sheet titles (-0.01em), string chip letters (700).
- **Body** (400 to 500, 15px, line-height 1.4): start panel copy (Ink 2, max 32ch), settings row labels (500), tuning row names (600).
- **Readout** (600, 14px): cents error above the needle, detected/target values; their terms sit in Ink 3 at 400.
- **Hint** (400, 13px, Ink 3 or Ink 2): row hints, tuning note lists, the "String N" caption (600, 0.08em, uppercase).
- **Label** (600, 12px, 0.06 to 0.08em, uppercase, Ink 3): segment options, sheet group headings, the instrument family before the tuning name, the ±cents scale ends (no tracking, not uppercased).

**The One Heavy Rule.** Weight 800 belongs to the note name alone; nothing else on the screen goes above 700.

## Layout

A single portrait column, `max-width: 600px` (`--col`), centred and full height (`100dvh`, safe-area padded). Top to bottom: top bar, string row, a flex stage that vertically centres the needle and note readout with a gap of `clamp(16px, 4dvh, 40px)`, then a footer holding the two segment sliders (grid 1fr : 1.4fr, 10px gap, column minus 32px) and a 56px waveform strip.

Spacing is small and tight: 4, 6, 8, 10, 14 and 22px recur, with 44px as the minimum hit target for every top-bar control and 56px as the minimum height for sheet rows. The needle canvas is `clamp(80px, 15dvh, 136px)` tall with 34px end labels either side.

Breakpoints: `(max-height: 700px)` compacts the screen (note 96px, needle 64px, chips 40px, waveform space removed); `(min-width: 720px)` enlarges the note to 156px and centres sheets as floating dialogs; under 420px the top bar swaps the tuning name for a short form when a capo is set; under 380px segment padding drops to 6px.

## Elevation & Depth

Flat. There is no `box-shadow`, `text-shadow` or blur anywhere in the build. Depth is tonal: Ground, Sheet, Raise and Raise 2 are successive lightness steps of the same cool grey, and the sheet backdrop is black at 72%. The one gradient is a 14px mask on the sheet body so scrolled rows fade under the header instead of being sliced.

**The No-Glow Rule.** Lamps are solid fills on black; nothing glows, blooms or casts a shadow.

## Shapes

Everything that is pressed is round. Full pills (999px) for segment sliders, tuning chips, the restore button, toggles and the capo badge; perfect circles for string chips (1.5px Line outline, max 48px), stepper buttons (40px), the close button, toggle knobs and the 112px mic button. List rows use the 12px radius, sheets use 20px top corners (all four from 720px wide). The needle is round too: dots are circles, and bars are round-capped strokes of the same width. The flat/sharp wedges are 7px round-joined chevrons.

## Components

### Needle (signature)
A canvas row of dots, about one per 29.5px of width (two at the centre), dot gap half a dot. Each dot eases toward its level every 60 Hz tick (rise 30% of the gap, fall 10%); above a threshold the circle stretches into a vertical bar. The pointer is about one dot wide with a soft edge and fills the sweep between frames. While in tune, the zone fills outward from the centre in green; a confirmed string fires a burst that sweeps the row green. Pointer dots blend from Idle toward Flat Blue or Sharp Red by side. The signed cents value (Readout, Ink) rides above the pointer; ±50 or ±25 labels sit at the ends.

### Note readout
The note name centred between two chevron wedges in a 1fr auto 1fr grid (max 520px). Idle wedges are Line; the flat wedge lights blue and nudges 4px inward, the sharp wedge lights red likewise; in tune both go 55% green and the note turns Tune Green. Without a stable pitch the note dims to 38% and the info row to 40%.

### String row
One column per string: 11px number in Ink 3, a circular chip, and a 5px mark dot that turns green once the string is tuned. Chip states: current (Ink, Ink 3 outline), flat (blue outline), sharp (red outline), in tune (green outline), confirmed (green fill, Tune Ink letter).

### Segment slider
A Line-outlined pill with 3px inset and a Raise 2 thumb that slides between options (240ms). Options are Labels in Ink 3, Ink when checked, Ink 2 on hover; 38px tall inside the outline.

### Top bar
Three flat pill buttons with no resting fill: calibration ("A4" label, 17px value, "Hz" unit), tuning (family label, name, optional cyan capo badge, chevron), settings icon (44px circle). Hover fills Raise.

### Mic button
A 112px Cue Cyan disc with a black microphone icon. Hover scales to 1.04, press to 0.97; while starting it turns Raise 2 and breathes; when the mic is blocked it becomes a 1.5px Sharp Red ring with a red icon.

### Sheet
A native `<dialog>` bottom sheet, max 520px, Sheet fill with a 1px Line border and no bottom border on phones. Rises 24px and fades in over 240ms. Header: 17px title, 44px circular close button (Raise 2 on hover). Groups are headed by Labels; rows divided by 1px Line.

### Settings rows
Toggle row: 15px label, 13px hint, 44 by 26 pill switch (Raise 2 track, Ink 2 knob; on: Cue Cyan track, black knob slid 18px). Stepper row: two 40px outlined circles around an 18px/600 value with a 12px unit; disabled steppers drop to 35% opacity.

### Tuning chips and rows
Recent tunings are 40px outline pills (14px/500, family in Ink 3). Full list rows are 56px with a 12px radius: 15px/600 name over a 13px Ink 2 note list, Raise on hover, Raise 2 and a green tick when current.

### Waveform
A 56px canvas stroke of the live signal, coloured by state: blue, red, green, or Idle at 35%.

## Do's and Don'ts

### Do:
- **Do** keep the ground pure black (#000) and every neutral on the hue-200 grey steps (Sheet, Raise, Raise 2, Line, Ink 3, Ink 2, Ink).
- **Do** reserve Flat Blue (#4f6eff), Sharp Red (#ff5050) and Tune Green (#33f06e) for pitch state, and pair each with position, a wedge or text so colour is never the only signal.
- **Do** use Cue Cyan (#35d2f4) only for start, on-state, focus and the capo badge.
- **Do** set every number in tabular figures and keep weight 800 for the note name alone.
- **Do** build controls as flat outline pills or circles on black with 1px or 1.5px Line borders and a 44px minimum hit target.
- **Do** animate only state changes, with the ease-out `cubic-bezier(0.16, 1, 0.3, 1)` at 160ms or 240ms, and respect reduced motion.
- **Do** change `src/tuner/palette.ts` and the `--flat`/`--sharp`/`--tune` tokens together.

### Don't:
- **Don't** draw an analogue gauge, a glowing arc, or a glass card; the needle is a row of dots.
- **Don't** add box-shadows, glows, blur or decorative gradients anywhere.
- **Don't** wrap content in cards; sheets are the only panel and they hold settings, not the reading.
- **Don't** use a second typeface or a fallback glyph for the sharp sign; use the authored SVG accidental.
- **Don't** put saturated colour on anything that does not mean flat, sharp, in tune or "control".
