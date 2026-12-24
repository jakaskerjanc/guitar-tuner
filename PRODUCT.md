# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primarily guitarists, but built for anyone who installs it: bass, banjo, mandolin and ukulele players use the same screen. The typical scene is a player holding an instrument at arm's length from a phone or laptop, plucking one string at a time, glancing at the screen between turns of a tuning peg. Hands are busy, attention is split, and the room may be dim (stage, rehearsal space, living room at night).

## Product Purpose

A real-time instrument tuner that runs in the browser and installs as a progressive web app. It listens through the microphone, works out which string (or which chromatic note) is being played, and shows how far off it is in cents until the string is confirmed in tune. Success means a string can be tuned without touching the device, and the reading is steady enough to trust.

## Positioning

A harmonic-comb pitch detector (whitened FFT spectrum, per-candidate partial scoring, short-memory candidate tracker, loudness gate and stability-gated smoothing) rather than a plain autocorrelation. It holds up on low strings, missing fundamentals and noisy rooms, and it is a free, installable, offline web app with no account, ads or purchases.

## Operating Context

- Used one string at a time, often repeatedly in short sessions (before a set, between songs).
- The device sits on a stand, a table or a knee; the screen must read from about a metre away.
- Must keep working offline once installed (PWA with a service worker and precached assets), and keep the screen awake while tuning.
- Microphone permission is the one gate; denied or blocked mic needs a clear recovery path.

## Capabilities and Constraints

- Instruments and tunings: 23 built-in presets (guitar 6 to 9 strings, Drop D, Double Drop D, open G/A/D/E, DADGAD, bass 4/5/5-tenor/6, banjo plectrum/tenor/5-string, mandolin, ukulele, tenor, baritone and bass ukulele). Pitches are stored as semitones from C0 (A4 = 57). Recently used tunings: last 4.
- Modes: Strings (match the played note to a string of the selected tuning) and Chromatic (nearest note of any pitch).
- Precision: MED (±5 cents in-tune window, needle spans ±50 cents) and HIGH (adjustable window, default ±2.5 cents, needle spans ±25 cents).
- In-tune confirmation: the state must hold 1000 ms, or 350 ms with faster in-tune detection on. Optional in-tune beep.
- Optional pitch readouts: signed cents error, detected Hz, target string/note/Hz.
- Settings: A4 calibration and capo/shift in semitones, all persisted on the device. Analysis runs at a fixed 30 frames per second (no power-saving mode: the measured cost is about 1% of a core, and a lower rate makes the needle and the stability gate worse).
- No reference-tone playback; strings are selected by detection only.
- No custom tuning editor (not requested).
- Stack: Vue 3, Pinia, TypeScript, Less, Vite with vite-plugin-pwa; deployed to Cloudflare Pages.

## Brand Commitments

- Name: Guitar Tuner (short name: Tuner).
- The UI follows the documented G-Tuner reference closely in structure and behavior (black ground, dot-row needle, flat/sharp/in-tune colour semantics), as the owner's explicit brief. No third-party names, logos or sounds are shipped.

## Evidence on Hand

- Algorithm and UI reference: `/home/jakas/Projects/g-tuner-apk/docs` (FINDINGS.md and three detail docs), plus the Python study ports in `../g-tuner-apk/reimpl` and the needle demo in `../g-tuner-apk/demo/needle.html`.
- No testimonials, user counts or benchmarks exist; none are to be claimed.

## Product Principles

1. The reading must be trustworthy before it is pretty: no needle until the pitch is stable.
2. Readable at arm's length, operable without touching the device.
3. Works offline, installs like an app, asks for nothing but the microphone.
4. Guitar first, every listed instrument fully supported.

## Accessibility & Inclusion

- Flat/sharp/in-tune is never colour alone: position, arrows and text carry it too.
- Respect reduced-motion preferences; keyboard-operable controls with visible focus.
