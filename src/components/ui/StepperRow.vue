<script setup lang="ts">
import { Minus, Plus } from 'lucide-vue-next'

const props = defineProps<{
  label: string
  hint?: string
  value: string
  unit?: string
  canDec: boolean
  canInc: boolean
  decLabel: string
  incLabel: string
}>()
const emit = defineEmits<{ dec: []; inc: [] }>()

let repeat = 0
let delay = 0

function fire(dir: 'dec' | 'inc') {
  if (dir === 'dec') emit('dec')
  else emit('inc')
}

function hold(dir: 'dec' | 'inc') {
  release()
  fire(dir)
  delay = window.setTimeout(() => {
    repeat = window.setInterval(() => {
      if ((dir === 'dec' && !props.canDec) || (dir === 'inc' && !props.canInc)) return release()
      fire(dir)
    }, 90)
  }, 420)
}

function release() {
  clearTimeout(delay)
  clearInterval(repeat)
}
</script>

<template>
  <div class="row">
    <span class="text">
      <span class="label">{{ label }}</span>
      <span v-if="hint" class="hint">{{ hint }}</span>
    </span>
    <span class="ctl">
      <button
        type="button"
        class="step"
        :aria-label="decLabel"
        :disabled="!canDec"
        @pointerdown.prevent="hold('dec')"
        @pointerup="release"
        @pointerleave="release"
        @pointercancel="release"
        @keydown.enter.prevent="emit('dec')"
        @keydown.space.prevent="emit('dec')"
      >
        <Minus :size="18" :stroke-width="2" />
      </button>
      <output class="val" aria-live="polite">
        {{ value }}<small v-if="unit">{{ unit }}</small>
      </output>
      <button
        type="button"
        class="step"
        :aria-label="incLabel"
        :disabled="!canInc"
        @pointerdown.prevent="hold('inc')"
        @pointerup="release"
        @pointerleave="release"
        @pointercancel="release"
        @keydown.enter.prevent="emit('inc')"
        @keydown.space.prevent="emit('inc')"
      >
        <Plus :size="18" :stroke-width="2" />
      </button>
    </span>
  </div>
</template>

<style scoped lang="less">
@import '../../assets/variables.less';

.row {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 56px;
  padding: 10px 0;
}

.text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.label {
  font-size: 15px;
  font-weight: 500;
}

.hint {
  font-size: 13px;
  color: var(--ink-3);
}

.ctl {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.step {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--line);
  display: grid;
  place-items: center;
  color: var(--ink-2);
  transition: border-color @dur-fast @ease-out, color @dur-fast @ease-out, background @dur-fast @ease-out;

  &:hover:not(:disabled) {
    border-color: var(--ink-3);
    color: var(--ink);
  }

  &:active:not(:disabled) {
    background: var(--raise-2);
  }

  &:disabled {
    opacity: 0.35;
    cursor: default;
  }
}

.val {
  min-width: 76px;
  text-align: center;
  font-size: 18px;
  font-weight: 600;

  small {
    margin-left: 3px;
    font-size: 12px;
    font-weight: 500;
    color: var(--ink-3);
  }
}
</style>
