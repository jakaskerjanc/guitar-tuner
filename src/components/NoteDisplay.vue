<script setup lang="ts">
defineProps<{
  detectedNote: string | null
  targetNote: string
  centsDeviation: number | null
}>()
</script>

<template>
  <div class="note-display">
    <div class="target-note">
      <span class="label">Target</span>
      <span class="note">{{ targetNote }}</span>
    </div>
    <div class="divider">→</div>
    <div class="detected-note">
      <span class="label">Detected</span>
      <span class="note" :class="{ dim: !detectedNote }">
        {{ detectedNote || '—' }}
      </span>
    </div>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.note-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
}

.target-note,
.detected-note {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.label {
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: @text-dim;
}

.note {
  font-size: 2.2rem;
  font-weight: 700;
  color: @text;
  min-width: 3rem;
  text-align: center;

  &.dim {
    color: @border;
  }
}

.divider {
  font-size: 1.2rem;
  color: @border;
  margin-top: 1.2rem;
}
</style>
