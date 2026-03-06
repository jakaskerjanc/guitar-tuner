<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  cents: number | null
  isInTune: boolean
}>()

// Map cents (-50 to +50) → needle rotation (-60deg to +60deg)
const needleRotation = computed(() => {
  if (props.cents === null) return 0
  const clamped = Math.max(-50, Math.min(50, props.cents))
  return (clamped / 50) * 60
})

const needleColor = computed(() => {
  if (props.cents === null) return '#555'
  const abs = Math.abs(props.cents)
  if (abs < 5) return '#22c55e'   // green
  if (abs < 15) return '#eab308'  // yellow
  return '#ef4444'                // red
})

// SVG arc path for the scale arc
// Arc from -60° to +60° at radius 90, center (100, 110)
function arcPath(radius: number): string {
  const cx = 100, cy = 110
  const startAngle = -60 * (Math.PI / 180) - Math.PI / 2
  const endAngle = 60 * (Math.PI / 180) - Math.PI / 2
  const x1 = cx + radius * Math.cos(startAngle)
  const y1 = cy + radius * Math.sin(startAngle)
  const x2 = cx + radius * Math.cos(endAngle)
  const y2 = cy + radius * Math.sin(endAngle)
  return `M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2}`
}

// Tick marks at -50,-40,...,0,...,40,+50 cents
const ticks = computed(() => {
  const result = []
  for (let c = -50; c <= 50; c += 10) {
    const angle = (c / 50) * 60 - 90  // degrees from top
    const rad = angle * (Math.PI / 180)
    const cx = 100, cy = 110, r = 90
    const isMajor = c === 0 || c === -50 || c === 50
    const inner = isMajor ? r - 14 : r - 8
    result.push({
      x1: cx + r * Math.cos(rad),
      y1: cy + r * Math.sin(rad),
      x2: cx + inner * Math.cos(rad),
      y2: cy + inner * Math.sin(rad),
      isMajor,
    })
  }
  return result
})
</script>

<template>
  <div class="meter-wrap">
    <svg viewBox="0 0 200 130" class="meter-svg" aria-hidden="true">
      <!-- Background arc -->
      <path :d="arcPath(90)" fill="none" stroke="#2a2a3e" stroke-width="18" stroke-linecap="round" />

      <!-- Colored zone arcs -->
      <!-- Flat zone (red) -->
      <path :d="arcPath(90)" fill="none" stroke="#7f1d1d" stroke-width="18"
            stroke-dasharray="47 500" stroke-dashoffset="-0" stroke-linecap="round" opacity="0.5" />
      <!-- Sharp zone (red) — mirrored -->
      <path :d="arcPath(90)" fill="none" stroke="#7f1d1d" stroke-width="18"
            stroke-dasharray="47 500" stroke-dashoffset="-141" stroke-linecap="round" opacity="0.5" />
      <!-- In-tune zone (green center) -->
      <path :d="arcPath(90)" fill="none" stroke="#14532d" stroke-width="18"
            stroke-dasharray="12 500" stroke-dashoffset="-82" stroke-linecap="round" opacity="0.7" />

      <!-- Tick marks -->
      <line v-for="(tick, i) in ticks" :key="i"
            :x1="tick.x1" :y1="tick.y1" :x2="tick.x2" :y2="tick.y2"
            :stroke="tick.isMajor ? '#aaa' : '#666'"
            :stroke-width="tick.isMajor ? 2 : 1" />

      <!-- Needle -->
      <g :style="`transform-origin: 100px 110px; transform: rotate(${needleRotation}deg); transition: transform 100ms ease-out`">
        <line x1="100" y1="110" x2="100" y2="28"
              :stroke="needleColor" stroke-width="2.5" stroke-linecap="round" />
        <circle cx="100" cy="110" r="5" :fill="needleColor" />
      </g>

      <!-- Center dot -->
      <circle cx="100" cy="110" r="3" fill="#888" />
    </svg>

    <div class="in-tune-indicator" :class="{ active: isInTune }">IN TUNE</div>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.meter-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.meter-svg {
  width: 100%;
  max-width: 300px;
}

.in-tune-indicator {
  font-size: 0.75rem;
  letter-spacing: 0.15em;
  font-weight: 700;
  color: @text-faint;
  transition: color @transition-med;

  &.active {
    color: @green;
    text-shadow: 0 0 8px fade(@green, 53%);
  }
}
</style>
