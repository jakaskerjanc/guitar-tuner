<script setup lang="ts">
import { A4_RANGE, HIGH_TOLERANCE_RANGE, SHIFT_RANGE, useSettings } from '../stores/settings'
import { shiftLabel } from '../music/labels'
import Sheet from './ui/Sheet.vue'
import StepperRow from './ui/StepperRow.vue'
import ToggleRow from './ui/ToggleRow.vue'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const s = useSettings()
</script>

<template>
  <Sheet title="Settings" :open="open" @close="emit('close')">
    <section class="group">
      <h3>Pitch</h3>
      <StepperRow
        label="Reference pitch"
        hint="Concert A4. Most music uses 440 Hz."
        :value="String(s.a4)"
        unit="Hz"
        :can-dec="s.a4 > A4_RANGE.min"
        :can-inc="s.a4 < A4_RANGE.max"
        dec-label="Lower reference pitch"
        inc-label="Raise reference pitch"
        @dec="s.setA4(s.a4 - 1)"
        @inc="s.setA4(s.a4 + 1)"
      />
      <StepperRow
        label="Capo / transpose"
        hint="Shifts every string by semitones."
        :value="shiftLabel(s.shift)"
        :can-dec="s.shift > SHIFT_RANGE.min"
        :can-inc="s.shift < SHIFT_RANGE.max"
        dec-label="Shift down a semitone"
        inc-label="Shift up a semitone"
        @dec="s.setShift(s.shift - 1)"
        @inc="s.setShift(s.shift + 1)"
      />
      <StepperRow
        label="High precision window"
        hint="How close counts as in tune when precision is HIGH."
        :value="'±' + s.highTolerance.toFixed(1)"
        unit="¢"
        :can-dec="s.highTolerance > HIGH_TOLERANCE_RANGE.min"
        :can-inc="s.highTolerance < HIGH_TOLERANCE_RANGE.max"
        dec-label="Narrow the in-tune window"
        inc-label="Widen the in-tune window"
        @dec="s.setHighTolerance(s.highTolerance - HIGH_TOLERANCE_RANGE.step)"
        @inc="s.setHighTolerance(s.highTolerance + HIGH_TOLERANCE_RANGE.step)"
      />
    </section>

    <section class="group">
      <h3>Tuning</h3>
      <ToggleRow v-model="s.quickTune" label="Faster in-tune detection" hint="Confirm after 0.35 s instead of 1 s." />
      <ToggleRow v-model="s.beep" label="In-tune sound" hint="A short chime when a string is confirmed." />
      <ToggleRow v-model="s.pitchInfo" label="Pitch readouts" hint="Cents error, detected and target frequency." />
    </section>

    <button type="button" class="restore" @click="s.restoreDefaults()">Restore default settings</button>
  </Sheet>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

h3 {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-3);
  margin: 22px 0 2px;
}

.group:first-child h3 {
  margin-top: 6px;
}

.group > .row + .row {
  border-top: 1px solid var(--line);
}

.restore {
  margin-top: 24px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: var(--pill);
  border: 1px solid var(--line);
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-2);
  transition: color @dur-fast @ease-out, border-color @dur-fast @ease-out;

  &:hover {
    color: var(--ink);
    border-color: var(--ink-3);
  }
}
</style>
