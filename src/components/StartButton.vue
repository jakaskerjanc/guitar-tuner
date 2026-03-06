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

<style scoped lang="less">
@import '../assets/variables.less';

.start-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.start-btn,
.stop-btn {
  .btn-base();
}

.start-btn {
  background: @indigo;
  color: #fff;

  &:hover:not(:disabled) {
    background: @indigo-light;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.stop-btn {
  background: transparent;
  border: 2px solid @border;
  color: @text-muted;

  &:hover {
    border-color: @red;
    color: @red;
  }
}

.denied-msg {
  font-size: 0.85rem;
  color: @red;
  text-align: center;
  max-width: 280px;
  line-height: 1.5;
}
</style>
