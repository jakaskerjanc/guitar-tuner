<script setup lang="ts">
import type { GuitarString } from '../types/tuner'

defineProps<{
  strings: GuitarString[]
  activeIndex: number
  autoDetect: boolean
}>()

const emit = defineEmits<{
  select: [index: number]
  toggleAutoDetect: []
}>()
</script>

<template>
  <div class="string-selector">
    <div class="string-buttons">
      <button
        v-for="gs in strings"
        :key="gs.index"
        class="string-btn"
        :class="{ active: activeIndex === gs.index && !autoDetect }"
        @click="emit('select', gs.index)"
      >
        {{ gs.note }}
      </button>
    </div>
    <button
      class="auto-btn"
      :class="{ active: autoDetect }"
      @click="emit('toggleAutoDetect')"
    >
      AUTO
    </button>
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.string-selector {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.string-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: center;
}

.string-btn {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  font-size: 0.8rem;
  font-weight: 600;
  .pill-btn-base();
}

.auto-btn {
  padding: 0.35rem 1.2rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  .pill-btn-base();
}
</style>
