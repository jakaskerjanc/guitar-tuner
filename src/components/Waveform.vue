<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { live } from '../tuner/bus'
import { PALETTE, css } from '../tuner/palette'

/**
 * Live waveform sliced to about 1.2 periods of the target note and aligned to a
 * rising zero crossing, so a steady note draws a steady trace.
 */
const wrap = ref<HTMLDivElement | null>(null)
const cv = ref<HTMLCanvasElement | null>(null)

let W = 0
let H = 0
let dpr = 1
let raf = 0
let buf = new Float32Array(0)
let gain = 1
let ro: ResizeObserver | null = null

function resize() {
  const el = wrap.value
  const c = cv.value
  if (!el || !c) return
  const r = el.getBoundingClientRect()
  W = Math.max(1, Math.round(r.width))
  H = Math.max(1, Math.round(r.height))
  dpr = Math.min(3, window.devicePixelRatio || 1)
  c.width = Math.round(W * dpr)
  c.height = Math.round(H * dpr)
}

function colorFor(): string {
  switch (live.side) {
    case 'in':
      return css(PALETTE.inTune)
    case 'flat':
      return css(PALETTE.flat)
    case 'sharp':
      return css(PALETTE.sharp)
    default:
      return css([PALETTE.idle[0], PALETTE.idle[1], PALETTE.idle[2], 0.35])
  }
}

function frame() {
  raf = requestAnimationFrame(frame)
  const a = live.analyser
  const c = cv.value
  if (!a || !c || document.hidden) return
  const ctx = c.getContext('2d')
  if (!ctx) return
  if (buf.length !== a.fftSize) buf = new Float32Array(a.fftSize)
  a.getFloatTimeDomainData(buf)

  const sr = a.context.sampleRate
  const period = sr / Math.max(20, live.periodHz)
  const span = Math.min(buf.length / 2, Math.round(period * 1.2))
  // newest complete slice, aligned to a rising zero crossing searched backwards
  let start = buf.length - span - 1
  const stop = Math.max(1, start - Math.ceil(period))
  for (let i = start; i > stop; i--) {
    if (buf[i - 1] < 0 && buf[i] >= 0) {
      start = i
      break
    }
  }

  let peak = 0
  for (let i = start; i < start + span; i++) peak = Math.max(peak, Math.abs(buf[i]))
  const target = 0.9 / Math.max(peak, 0.02)
  gain += (target - gain) * (target < gain ? 0.5 : 0.08)

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)
  const mid = H / 2
  ctx.lineWidth = 2
  ctx.lineJoin = 'round'
  ctx.strokeStyle = colorFor()
  ctx.beginPath()
  for (let x = 0; x <= W; x++) {
    const p = start + (x / W) * span
    const i = Math.floor(p)
    const f = p - i
    const v = buf[i] * (1 - f) + (buf[i + 1] ?? 0) * f
    const y = mid - Math.max(-1, Math.min(1, v * gain)) * (mid - 2)
    if (x === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()
}

onMounted(() => {
  ro = new ResizeObserver(resize)
  if (wrap.value) ro.observe(wrap.value)
  resize()
  raf = requestAnimationFrame(frame)
})

onUnmounted(() => {
  cancelAnimationFrame(raf)
  ro?.disconnect()
})
</script>

<template>
  <div ref="wrap" class="wave" aria-hidden="true">
    <canvas ref="cv"></canvas>
  </div>
</template>

<style scoped>
.wave {
  position: relative;
  height: 56px;
  width: 100%;
  max-width: calc(var(--col) - 32px);
  margin: 0 auto;
}

canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
</style>
