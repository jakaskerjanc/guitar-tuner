<script setup lang="ts">
defineProps<{
  permissionState: 'idle' | 'requesting' | 'granted' | 'denied'
  isListening: boolean
}>()

const emit = defineEmits<{
  start: []
  stop: []
}>()
</script>

<template>
  <div class="start-wrap">
    <button
      v-if="!isListening && permissionState !== 'denied'"
      class="start-btn"
      :disabled="permissionState === 'requesting'"
      @click="emit('start')"
    >
      {{ permissionState === 'requesting' ? 'Requesting…' : 'Start Tuner' }}
    </button>

    <button
      v-if="isListening"
      class="stop-btn"
      @click="emit('stop')"
    >
      Stop
    </button>

    <div v-if="permissionState === 'denied'" class="denied-msg">
      Microphone access denied. Please allow access in browser settings and reload.
    </div>
  </div>
</template>

<style scoped>
.start-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.start-btn,
.stop-btn {
  padding: 0.75rem 2.5rem;
  border-radius: 999px;
  border: none;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 150ms ease;
}

.start-btn {
  background: #6366f1;
  color: #fff;
}

.start-btn:hover:not(:disabled) {
  background: #818cf8;
}

.start-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.stop-btn {
  background: transparent;
  border: 2px solid #444;
  color: #aaa;
}

.stop-btn:hover {
  border-color: #ef4444;
  color: #ef4444;
}

.denied-msg {
  font-size: 0.85rem;
  color: #ef4444;
  text-align: center;
  max-width: 280px;
  line-height: 1.5;
}
</style>
