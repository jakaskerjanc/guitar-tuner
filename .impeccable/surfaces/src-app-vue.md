---
version: 1
slug: "src-app-vue"
primary_target: "src/App.vue"
related_targets: []
---

# Tuner screen

- Scope: the single tuner screen (start state, listening state, tuning picker, settings sheet). Mode: Operate.
- Audience and job: a player with an instrument in hand tunes one string at a time from about a metre away.
- Constraints: installable offline PWA, microphone only, screen kept awake while listening, portrait-first but must hold on desktop.
- Open decisions: none.

## Direction contract

THESIS: The needle is a row of lights, not a dial. Dots stretch into bars as the pitch arrives, a green zone fills outward while the in-tune state is held, and a burst confirms it. Refuses the category's analogue gauge, glowing arc and glass card.

OWN-WORLD: Pure black ground. Light only where it means something: blue toward flat, red toward sharp, green at the centre and when tuned, a dim cool white for idle dots. One workhorse sans for labels, tabular figures for every number, a heavy display cut only for the note name. Controls are flat text-and-outline pills on black; no cards, no shadows.

STORY: Open, tap once to allow the mic, pluck. The string lights in the string row, the needle shows which way to turn, the zone fills, the burst and optional beep say done, move on to the next string.

FIRST VIEWPORT: Top row: A4 calibration at left, tuning name and capo at right. String row under it. Cents scale and full-width dot needle at the vertical third. Huge note name centred with flat and sharp arrows either side. MED/HIGH and Strings/Chromatic sliders below, waveform strip at the bottom. Start state replaces needle and note with one mic button.

FORM: seed: none (pinned) "update the UI to match or for it to be similar to the one in the documentation"

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
