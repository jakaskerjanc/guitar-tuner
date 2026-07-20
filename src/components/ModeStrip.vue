<script setup lang="ts">
import { useTunerStore } from '../stores/tuner'

const store = useTunerStore()
</script>

<template>
  <div class="mode-strip">
    <span class="mode-dot" :class="{ auto: store.mode === 'chromatic' }"></span>
    <template v-if="store.mode === 'chromatic'">Auto — detecting any note</template>
    <template v-else>
      Manual — tap a string, or
      <button class="mode-strip-link" @click="store.setMode('chromatic')">switch to Auto</button>
    </template>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.mode-strip {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px 22px 0;
  font-family: @font-mono;
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--muted);
}

.mode-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--muted);
  flex-shrink: 0;

  &.auto {
    background: var(--acc);
    box-shadow: 0 0 0 3px color-mix(in oklch, var(--acc) 25%, transparent);
  }
}

.mode-strip-link {
  color: var(--fg);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
