<script setup lang="ts">
import { computed } from 'vue'
import { Mic, MicOff } from 'lucide-vue-next'
import type { MicStatus } from '../stores/tuner'

const props = defineProps<{ status: MicStatus; detail?: string }>()
const emit = defineEmits<{ start: [] }>()

const copy = computed(() => {
  switch (props.status) {
    case 'requesting':
      return { title: 'Waiting for the microphone', body: 'Allow access in the prompt to start tuning.' }
    case 'denied':
      return {
        title: 'Microphone is blocked',
        body: 'Allow microphone access for this site in your browser settings, then try again.',
      }
    case 'unsupported':
      return {
        title: 'This browser can’t listen',
        body: 'Open the tuner over HTTPS in a current browser such as Chrome, Safari or Firefox.',
      }
    case 'error':
      return {
        title: 'Couldn’t start the microphone',
        body: props.detail || 'Check that no other app is using it, then try again.',
      }
    default:
      return { title: 'Start tuning', body: 'Pluck a string and the tuner finds it. Audio never leaves this device.' }
  }
})

const blocked = computed(() => props.status === 'denied' || props.status === 'unsupported' || props.status === 'error')
</script>

<template>
  <div class="start">
    <button
      type="button"
      class="mic"
      :class="{ busy: status === 'requesting', blocked }"
      :disabled="status === 'requesting' || status === 'unsupported'"
      :aria-describedby="'start-body'"
      @click="emit('start')"
    >
      <component :is="blocked ? MicOff : Mic" :size="34" :stroke-width="1.75" aria-hidden="true" />
      <span class="sr-only">{{ blocked && status !== 'unsupported' ? 'Try again' : 'Start tuning' }}</span>
    </button>
    <h1 class="title">{{ copy.title }}</h1>
    <p id="start-body" class="body">{{ copy.body }}</p>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.start {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14px;
  padding: 0 28px;
}

.mic {
  width: 112px;
  height: 112px;
  margin-bottom: 10px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--bg);
  background: var(--cue);
  transition: transform @dur @ease-out, background @dur-fast @ease-out;

  &:hover:not(:disabled) {
    transform: scale(1.04);
  }

  &:active:not(:disabled) {
    transform: scale(0.97);
  }

  &.busy {
    background: var(--raise-2);
    color: var(--ink-2);
    animation: breathe 1.6s ease-in-out infinite;
  }

  &.blocked {
    background: transparent;
    border: 1.5px solid var(--sharp);
    color: var(--sharp);
  }

  &:disabled {
    cursor: default;
  }
}

.title {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.015em;
  text-wrap: balance;
}

.body {
  max-width: 32ch;
  font-size: 15px;
  color: var(--ink-2);
  text-wrap: pretty;
}

@keyframes breathe {
  50% {
    transform: scale(0.94);
  }
}
</style>
