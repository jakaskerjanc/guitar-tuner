<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  cents: number | null
}>()

const label = computed(() => {
  if (props.cents === null) return null
  const rounded = Math.round(props.cents)
  if (rounded === 0) return '0 cents'
  return `${rounded > 0 ? '+' : ''}${rounded} cents`
})

const colorClass = computed(() => {
  if (props.cents === null) return ''
  const abs = Math.abs(props.cents)
  if (abs < 5) return 'green'
  if (abs < 15) return 'yellow'
  return 'red'
})
</script>

<template>
  <div class="cents-display" :class="colorClass">
    {{ label ?? '— cents' }}
  </div>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.cents-display {
  font-size: 1rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #555;
  min-width: 7rem;
  text-align: center;
  transition: color @transition-fast;

  &.green  { color: @green; }
  &.yellow { color: @yellow; }
  &.red    { color: @red; }
}
</style>
