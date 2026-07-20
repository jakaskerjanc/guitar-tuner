<script setup lang="ts">
import { computed } from 'vue'
import { useTunerStore, TOLERANCE } from '../stores/tuner'
import { tuneColor, inTune as isInTune, centsLabel } from '../utils/tuneColor'

const store = useTunerStore()

const d = computed(() => store.detection)
const detected = computed(() => d.value.detected)
const cents = computed(() => (detected.value ? d.value.cents : null))
const inTune = computed(() => isInTune(cents.value, TOLERANCE))
const accent = computed(() => tuneColor(cents.value, TOLERANCE))

const flat = computed(() => cents.value != null && cents.value < -TOLERANCE)
const sharp = computed(() => cents.value != null && cents.value > TOLERANCE)

const COUNT = 21 // index 10 == center (bars)

const dots = computed(() => {
  const c = cents.value
  const activeIdx = c == null ? null : Math.round(((c + 50) / 100) * (COUNT - 1))
  const out: Array<
    | { bars: true }
    | { bars: false; background: string; transform: string; boxShadow: string }
  > = []
  for (let i = 0; i < COUNT; i++) {
    if (i === 10) {
      out.push({ bars: true })
      continue
    }
    const active = activeIdx === i && !inTune.value && detected.value
    const distFromCenter = Math.abs(i - 10) / 10
    const baseAlpha = 0.28 + (1 - distFromCenter) * 0.22
    out.push({
      bars: false,
      background: active ? accent.value : `rgba(34,180,90,${baseAlpha})`,
      transform: active ? 'scale(1.9)' : 'scale(1)',
      boxShadow: active ? `0 0 16px ${accent.value}` : 'none',
    })
  }
  return out
})

const barColor = computed(() => (inTune.value ? accent.value : '#1e3d24'))
</script>

<template>
  <div class="face face-rail">
    <div class="rail">
      <span class="rail-end">−50</span>
      <div class="rail-track">
        <template v-for="(dot, i) in dots" :key="i">
          <div v-if="dot.bars" class="rail-bars" :style="{ '--c': barColor }">
            <span class="rail-bar" :class="{ lit: inTune }"></span>
            <span class="rail-bar" :class="{ lit: inTune }"></span>
          </div>
          <span
            v-else
            class="rail-dot"
            :style="{ background: dot.background, transform: dot.transform, boxShadow: dot.boxShadow }"
          ></span>
        </template>
      </div>
      <span class="rail-end">+50</span>
    </div>

    <div class="rail-note-row">
      <span
        class="rail-arrow"
        :style="{ color: flat ? accent : '#143a1e', filter: flat ? `drop-shadow(0 0 14px ${accent})` : 'none' }"
        >◀</span
      >
      <div class="rail-note">
        <span
          v-if="d.string"
          class="rail-strnum"
          :style="{ color: inTune ? accent : '#fff' }"
          >{{ d.string.str }}</span
        >
        <span class="rail-letter">{{ detected ? d.note : '–' }}</span>
        <span v-if="detected" class="rail-oct">{{ d.octave }}</span>
      </div>
      <span
        class="rail-arrow"
        :style="{ color: sharp ? accent : '#143a1e', filter: sharp ? `drop-shadow(0 0 14px ${accent})` : 'none' }"
        >▶</span
      >
    </div>

    <div class="rail-readout">
      <span :style="{ color: detected ? accent : '#3a3d3a' }">{{ centsLabel(cents) }}</span>
      <span class="rail-readout-unit">cents</span>
      <span v-if="detected && d.freq != null" class="rail-hz">{{ d.freq.toFixed(1) }} Hz</span>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.face {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.face-rail {
  gap: clamp(26px, 5vh, 54px);
}

.rail {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  max-width: 620px;
}

.rail-end {
  font-family: @font-mono;
  font-size: 13px;
  color: var(--muted);
  flex-shrink: 0;
}

.rail-track {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 66px;
}

.rail-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  transition: transform 0.09s, background 0.09s, box-shadow 0.09s;
  flex-shrink: 0;
}

.rail-bars {
  display: flex;
  gap: 7px;
  margin: 0 4px;
}

.rail-bar {
  width: 7px;
  height: 56px;
  border-radius: 4px;
  background: var(--c);
  transition: background 0.12s, box-shadow 0.12s;

  &.lit {
    box-shadow: 0 0 22px -2px var(--c);
  }
}

.rail-note-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(20px, 4vw, 46px);
}

.rail-arrow {
  font-size: clamp(40px, 7vh, 64px);
  line-height: 1;
  transition: color 0.12s, filter 0.12s;
}

.rail-note {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.rail-strnum {
  font-size: clamp(120px, 22vh, 210px);
  font-weight: 800;
  line-height: 0.8;
  letter-spacing: -0.04em;
}

.rail-letter {
  font-size: clamp(96px, 17vh, 170px);
  font-weight: 800;
  line-height: 0.8;
  letter-spacing: -0.03em;
}

.rail-oct {
  font-size: clamp(28px, 4vh, 44px);
  font-weight: 700;
  color: var(--muted);
}

.rail-readout {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-family: @font-mono;
  font-size: 14px;
  color: var(--muted);

  span:first-child {
    font-size: 19px;
    font-weight: 700;
  }
}

.rail-readout-unit {
  font-size: 12px;
}

.rail-hz {
  margin-left: 10px;
}

@media (max-width: 480px) {
  .rail-track {
    gap: 4px;
  }
}
</style>
