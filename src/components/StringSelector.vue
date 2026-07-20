<script setup lang="ts">
import { useTunerStore } from '../stores/tuner'
import { midiToFreq } from '../utils/tunings'
import { playTone } from '../utils/tone'
import type { InstrumentString } from '../types/tuner'

const store = useTunerStore()

function pick(s: InstrumentString) {
  store.setMode('instrument')
  playTone(midiToFreq(s.midi, store.refA))
}
</script>

<template>
  <div class="strings">
    <button
      v-for="s in store.tuning.strings"
      :key="s.str"
      class="string-btn"
      :class="{ active: store.detectedString?.str === s.str }"
      :title="'Play ' + s.name + s.oct"
      @click="pick(s)"
    >
      <span class="string-note">{{ s.name }}</span>
      <span class="string-num">{{ s.str }}</span>
    </button>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.strings {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(8px, 2vw, 18px);
  padding: 18px 28px 24px;
  border-top: 1px solid var(--line);
}

.string-btn {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  border: 1px solid var(--btn-line);
  background: var(--btn);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: @transition-fast;
  flex-shrink: 0;

  &:hover {
    border-color: var(--muted);
    transform: translateY(-2px);
  }

  &.active {
    background: var(--acc);
    border-color: var(--acc);
    box-shadow: 0 0 24px -4px oklch(0.8 0.2 150 / 0.7);
    transform: translateY(-2px);

    .string-note,
    .string-num {
      color: #04210f;
    }
  }
}

.string-note {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1;
}

.string-num {
  font-family: @font-mono;
  font-size: 9px;
  color: var(--muted);
  margin-top: 2px;
}

@media (max-width: 480px) {
  .strings {
    padding: 16px 10px 26px;
    gap: 6px;
  }

  .string-btn {
    width: 48px;
    height: 48px;
  }
}
</style>
