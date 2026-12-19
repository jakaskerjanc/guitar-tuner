<script setup lang="ts" generic="T extends string">
const props = defineProps<{
  label: string
  options: ReadonlyArray<{ value: T; text: string }>
  modelValue: T
}>()
const emit = defineEmits<{ 'update:modelValue': [value: T] }>()

function onKey(e: KeyboardEvent) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
  e.preventDefault()
  const i = props.options.findIndex((o) => o.value === props.modelValue)
  const dir = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
  const next = props.options[(i + dir + props.options.length) % props.options.length]
  emit('update:modelValue', next.value)
  ;(e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-v="${next.value}"]`)?.focus()
}
</script>

<template>
  <div
    class="seg"
    role="radiogroup"
    :aria-label="label"
    :style="{ '--n': options.length, '--i': options.findIndex((o) => o.value === modelValue) }"
    @keydown="onKey"
  >
    <span class="seg-thumb" aria-hidden="true"></span>
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      role="radio"
      class="seg-opt"
      :data-v="o.value"
      :aria-checked="o.value === modelValue"
      :tabindex="o.value === modelValue ? 0 : -1"
      @click="emit('update:modelValue', o.value)"
    >
      {{ o.text }}
    </button>
  </div>
</template>

<style scoped lang="less">
@import '../../assets/variables.less';

.seg {
  position: relative;
  display: grid;
  /* equal tracks that never grow past their share, so the thumb always lines up */
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  border: 1px solid var(--line);
  border-radius: var(--pill);
  padding: 3px;
  min-width: 0;
}

.seg-thumb {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: 3px;
  width: calc((100% - 6px) / var(--n));
  border-radius: var(--pill);
  background: var(--raise-2);
  transform: translateX(calc(100% * var(--i)));
  transition: transform @dur @ease-out;
}

.seg-opt {
  position: relative;
  min-height: 38px;
  padding: 0 6px;
  border-radius: var(--pill);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-3);
  transition: color @dur-fast @ease-out;
  white-space: nowrap;

  &[aria-checked='true'] {
    color: var(--ink);
  }

  &:hover {
    color: var(--ink-2);
  }

  &[aria-checked='true']:hover {
    color: var(--ink);
  }

  &:focus-visible {
    outline-offset: 0;
  }
}

@media (max-width: 360px) {
  .seg-opt {
    font-size: 11px;
    letter-spacing: 0.03em;
  }
}
</style>
