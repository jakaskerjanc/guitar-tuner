<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { NeedleModel } from '../tuner/needleModel'
import { live } from '../tuner/bus'
import { PALETTE, css } from '../tuner/palette'
import { useSettings } from '../stores/settings'
import { useTuner } from '../stores/tuner'
import { centsLabel } from '../music/labels'

const settings = useSettings()
const tuner = useTuner()

const wrap = ref<HTMLDivElement | null>(null)
const cv = ref<HTMLCanvasElement | null>(null)

const cents = computed(() => (tuner.reading.hasPitch ? tuner.reading.cents : null))
/** Error readout position along the needle, 0..100%. */
const errorX = computed(() => {
  const c = cents.value ?? 0
  const f = Math.max(-1, Math.min(1, c / settings.fullScale))
  return 50 + f * 50
})

let model: NeedleModel | null = null
let W = 0
let H = 0
let dpr = 1
let raf = 0
let lastSeq = -1
let acc = 0
let lastFrame = 0
let ro: ResizeObserver | null = null
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

const BURST_UP = 0.35
const BURST_DOWN = 0.6

function burstAt(now: number): number {
  const t = now - live.burstAt
  if (t < 0 || t > BURST_UP + BURST_DOWN || reduced.matches) return 0
  return t < BURST_UP ? t / BURST_UP : 1 - (t - BURST_UP) / BURST_DOWN
}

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
  model = new NeedleModel(W, H)
  lastSeq = -1
  draw()
}

function draw() {
  const c = cv.value
  const m = model
  if (!c || !m) return
  const ctx = c.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)
  const n = m.n
  const w = W / ((n - 1) * 0.5 + n)
  const gap = w * 0.5
  const mid = H / 2
  ctx.lineCap = 'round'
  ctx.lineWidth = w
  const hasPitch = m.hasPitch
  m.dots.forEach((dot, i) => {
    const x = (w + gap) * i + w / 2
    const col = css(m.color(dot, PALETTE, hasPitch, live.side === 'in'))
    const lv = m.level(dot)
    const stretch = lv <= m.ratio ? 0 : (lv - m.ratio) / (1 - m.ratio)
    if (stretch === 0) {
      ctx.fillStyle = col
      ctx.beginPath()
      ctx.arc(x, mid, w / 2, 0, Math.PI * 2)
      ctx.fill()
    } else {
      const half = (mid - w / 2) * stretch
      ctx.strokeStyle = col
      ctx.beginPath()
      ctx.moveTo(x, mid - half)
      ctx.lineTo(x, mid + half)
      ctx.stroke()
    }
  })
}

function frame(ms: number) {
  raf = requestAnimationFrame(frame)
  const m = model
  if (!m) return
  const now = ms / 1000
  if (live.seq !== lastSeq) {
    lastSeq = live.seq
    m.submit(live.pos, live.t, live.locked)
  }
  m.active = live.active && tuner.status === 'listening'
  acc += Math.min(0.1, now - (lastFrame || now))
  lastFrame = now
  const burst = burstAt(performance.now() / 1000)
  let steps = 0
  while (acc >= 1 / 60 && steps < 6) {
    acc -= 1 / 60
    steps++
    m.tick(live.progress, burst)
  }
  if (steps) draw()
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
  <div class="needle" :class="{ dim: !tuner.reading.hasPitch }">
    <div v-if="settings.pitchInfo" class="err-track" aria-hidden="true">
      <span class="err" :style="{ left: errorX + '%' }">{{ cents == null ? '' : centsLabel(cents) }}</span>
    </div>
    <div class="row">
      <span class="end flat">−{{ settings.fullScale }}</span>
      <div ref="wrap" class="canvas-wrap">
        <canvas ref="cv" class="cv" aria-hidden="true"></canvas>
      </div>
      <span class="end sharp">+{{ settings.fullScale }}</span>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.needle {
  width: 100%;
  max-width: var(--col);
  margin: 0 auto;
}

.err-track {
  position: relative;
  height: 22px;
  margin: 0 44px;
}

.err {
  position: absolute;
  bottom: 2px;
  transform: translateX(-50%);
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  transition: left 120ms linear, opacity @dur @ease-out;
  white-space: nowrap;
}

.dim .err {
  opacity: 0.15;
}

.row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.end {
  width: 34px;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
  text-align: center;
}

.canvas-wrap {
  flex: 1;
  min-width: 0;
  height: clamp(80px, 15dvh, 136px);
  position: relative;
}

.cv {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

@media @compact-h {
  .canvas-wrap {
    height: 64px;
  }
}
</style>
