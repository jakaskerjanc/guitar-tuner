<script setup lang="ts">
defineProps<{ label: string; hint?: string }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <button type="button" role="switch" class="row" :aria-checked="model" @click="model = !model">
    <span class="text">
      <span class="label">{{ label }}</span>
      <span v-if="hint" class="hint">{{ hint }}</span>
    </span>
    <span class="switch" aria-hidden="true"><span class="knob"></span></span>
  </button>
</template>

<style scoped lang="less">
@import '../../assets/variables.less';

.row {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  min-height: 56px;
  padding: 10px 0;
  text-align: left;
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

.switch {
  flex-shrink: 0;
  width: 44px;
  height: 26px;
  border-radius: var(--pill);
  background: var(--raise-2);
  border: 1px solid var(--line);
  position: relative;
  transition: background @dur-fast @ease-out, border-color @dur-fast @ease-out;
}

.knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--ink-2);
  transition: transform @dur @ease-out, background @dur-fast @ease-out;
}

.row[aria-checked='true'] .switch {
  background: var(--cue);
  border-color: var(--cue);
}

.row[aria-checked='true'] .knob {
  transform: translateX(18px);
  background: var(--bg);
}

.row:hover .switch {
  border-color: var(--ink-3);
}
</style>
