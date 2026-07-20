<script setup lang="ts">
import type { PermissionState } from '../types/tuner'

const props = defineProps<{
  status: PermissionState
}>()

const emit = defineEmits<{ start: [] }>()

const title = {
  idle: 'Tap to tune',
  requesting: 'Starting…',
  granted: 'Tap to tune',
  denied: 'Microphone blocked',
}

function onClick() {
  if (props.status !== 'requesting') emit('start')
}
</script>

<template>
  <div class="overlay">
    <button class="mic-btn" :disabled="status === 'requesting'" @click="onClick">
      <span class="mic-glyph"></span>
    </button>
    <div class="overlay-title">{{ title[status] }}</div>
    <div class="overlay-sub">
      {{
        status === 'denied'
          ? 'Allow microphone access in your browser, then tap to retry.'
          : 'Uses your microphone to listen to each string. Nothing is recorded.'
      }}
    </div>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  text-align: center;
  padding: 24px;
}

.mic-btn {
  width: 104px;
  height: 104px;
  border-radius: 50%;
  border: 1.5px solid var(--line);
  background: var(--panel);
  display: grid;
  place-items: center;
  transition: 0.2s;
  position: relative;

  &:hover {
    border-color: var(--acc);
    box-shadow: 0 0 40px -10px oklch(0.8 0.2 150 / 0.6);
  }

  &:disabled {
    opacity: 0.5;
  }
}

.mic-glyph {
  width: 20px;
  height: 32px;
  border-radius: 10px;
  background: var(--acc);
  position: relative;

  &::after {
    content: '';
    position: absolute;
    left: 50%;
    bottom: -13px;
    transform: translateX(-50%);
    width: 30px;
    height: 16px;
    border: 2px solid var(--acc);
    border-top: none;
    border-radius: 0 0 16px 16px;
  }

  &::before {
    content: '';
    position: absolute;
    left: 50%;
    bottom: -22px;
    transform: translateX(-50%);
    width: 2px;
    height: 8px;
    background: var(--acc);
  }
}

.overlay-title {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.overlay-sub {
  font-size: 13px;
  color: var(--muted);
  max-width: 280px;
  line-height: 1.5;
}

@media (max-width: 480px) {
  .overlay {
    gap: 10px;
  }

  .mic-btn {
    width: 76px;
    height: 76px;
  }

  .overlay-title {
    font-size: 18px;
  }

  .overlay-sub {
    font-size: 12px;
    max-width: 240px;
  }
}
</style>
