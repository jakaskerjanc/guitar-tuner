<script setup lang="ts">
import { computed } from 'vue'
import { useSettings } from '../stores/settings'
import { useTuner } from '../stores/tuner'
import { stringNumber, noteLabel } from '../music/tunings'
import { hzLabel, shiftLabel } from '../music/labels'
import NoteName from './ui/NoteName.vue'

const settings = useSettings()
const tuner = useTuner()

const r = computed(() => tuner.reading)
const side = computed(() => (r.value.hasPitch ? (tuner.confirmed ? 'in' : r.value.side) : 'none'))
const stringNum = computed(() =>
  settings.viewMode === 'strings' && r.value.stringIndex != null
    ? stringNumber(settings.tuning, r.value.stringIndex)
    : null,
)

const status = computed(() => {
  if (!r.value.hasPitch || r.value.notePitch == null) return 'Listening'
  const name = noteLabel(r.value.notePitch)
  if (r.value.targetPitch == null) return `${name}, no matching string`
  if (tuner.confirmed) return `${name} in tune`
  if (side.value === 'flat') return `${name} flat, tune up`
  if (side.value === 'sharp') return `${name} sharp, tune down`
  return `${name}, holding`
})


</script>

<template>
  <div class="readout" :class="[`side-${side}`, { dim: !r.hasPitch }]">
    <div class="note-row">
      <svg class="wedge flat" viewBox="0 0 40 64" aria-hidden="true">
        <path d="M6 6 L34 32 L6 58" />
      </svg>

      <div class="note">
        <NoteName v-if="r.notePitch != null" :pitch="r.notePitch" class="name" />
        <span v-else class="name placeholder" aria-hidden="true">–</span>
      </div>

      <svg class="wedge sharp" viewBox="0 0 40 64" aria-hidden="true">
        <path d="M34 6 L6 32 L34 58" />
      </svg>
    </div>

    <p class="str-cap" aria-hidden="true">{{ stringNum != null ? `String ${stringNum}` : '\u00a0' }}</p>
    <p class="sr-only" aria-live="polite">{{ status }}</p>

    <dl v-if="settings.pitchInfo" class="info">
      <div>
        <dt>Detected</dt>
        <dd>{{ r.hasPitch && r.hz != null ? hzLabel(r.hz) + ' Hz' : '----' }}</dd>
      </div>
      <div>
        <dt>Target</dt>
        <dd v-if="r.targetHz != null && r.notePitch != null">
          <NoteName :pitch="r.notePitch" inline />
          <template v-if="settings.shift"> ({{ shiftLabel(settings.shift) }})</template>
          · {{ hzLabel(r.targetHz) }} Hz
        </dd>
        <dd v-else>----</dd>
      </div>
    </dl>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.readout {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
}

.note-row {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  width: 100%;
  max-width: 520px;
}

.wedge {
  width: 34px;
  height: 56px;
  fill: none;
  stroke: var(--line);
  stroke-width: 7;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke @dur-fast @ease-out, transform @dur @ease-out;

  &.flat {
    justify-self: end;
    margin-right: clamp(12px, 5vw, 36px);
  }

  &.sharp {
    justify-self: start;
    margin-left: clamp(12px, 5vw, 36px);
  }
}

.side-flat .wedge.flat {
  stroke: var(--flat);
  transform: translateX(4px);
}

.side-sharp .wedge.sharp {
  stroke: var(--sharp);
  transform: translateX(-4px);
}

.side-in .wedge {
  stroke: color-mix(in oklch, var(--tune) 55%, transparent);
}

.note {
  display: flex;
  align-items: baseline;
  justify-content: center;
  min-width: 2.2ch;
  font-size: 128px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.03em;
  transition: color @dur @ease-out, opacity @dur @ease-out;
}

.str-cap {
  margin-top: -6px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.placeholder {
  color: var(--line);
}

.side-in .note {
  color: var(--tune);
}

.dim .note {
  opacity: 0.38;
}

.info {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 22px;
  max-width: calc(var(--col) - 32px);
  padding: 0 16px;
  font-size: 14px;
  transition: opacity @dur @ease-out;

  div {
    display: flex;
    gap: 7px;
  }

  dt {
    color: var(--ink-3);
  }

  dd {
    font-weight: 600;
  }
}

.dim .info {
  opacity: 0.4;
}

@media (max-width: 420px) {
  .info {
    flex-direction: column;
    align-items: center;
  }
}

@media @compact-h {
  .note {
    font-size: 96px;
  }

  .wedge {
    width: 28px;
    height: 46px;
  }
}

@media @wide {
  .note {
    font-size: 156px;
  }
}
</style>
