<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSettings, type Precision, type ViewMode } from './stores/settings'
import { useTuner } from './stores/tuner'
import { useTunerAudio } from './tuner/useTunerAudio'
import TopBar from './components/TopBar.vue'
import StringRow from './components/StringRow.vue'
import Needle from './components/Needle.vue'
import NoteReadout from './components/NoteReadout.vue'
import Waveform from './components/Waveform.vue'
import StartPanel from './components/StartPanel.vue'
import TuningSheet from './components/TuningSheet.vue'
import SettingsSheet from './components/SettingsSheet.vue'
import SegSlider from './components/ui/SegSlider.vue'

const settings = useSettings()
const tuner = useTuner()
const { start } = useTunerAudio()

const listening = computed(() => tuner.status === 'listening')
const sheet = ref<'none' | 'tunings' | 'settings'>('none')

const precisionOptions = [
  { value: 'med', text: 'Med' },
  { value: 'high', text: 'High' },
] as const satisfies ReadonlyArray<{ value: Precision; text: string }>

const modeOptions = [
  { value: 'strings', text: 'Strings' },
  { value: 'chromatic', text: 'Chromatic' },
] as const satisfies ReadonlyArray<{ value: ViewMode; text: string }>

/** What the current choice does, shown under each switch. */
const precisionHint = computed(() =>
  settings.precision === 'high'
    ? `In tune within ±${settings.highTolerance.toFixed(1)} ¢`
    : 'In tune within ±5 ¢',
)
const modeHint = computed(() =>
  settings.viewMode === 'strings' ? 'Finds which string you play' : 'Names the nearest note, any pitch',
)
</script>

<template>
  <div class="app">
    <TopBar @tunings="sheet = 'tunings'" @settings="sheet = 'settings'" />
    <StringRow />

    <main class="stage">
      <template v-if="listening">
        <Needle />
        <NoteReadout />
      </template>
      <StartPanel v-else :status="tuner.status" :detail="tuner.errorDetail" @start="start" />
    </main>

    <footer class="foot">
      <div class="switches">
        <div class="field">
          <SegSlider
            v-model="settings.precision"
            label="Precision"
            :options="precisionOptions"
            aria-describedby="precision-hint"
          />
          <p id="precision-hint" class="hint">{{ precisionHint }}</p>
        </div>
        <div class="field">
          <SegSlider v-model="settings.viewMode" label="Mode" :options="modeOptions" aria-describedby="mode-hint" />
          <p id="mode-hint" class="hint">{{ modeHint }}</p>
        </div>
      </div>
      <Waveform v-if="listening" />
      <div v-else class="wave-space" aria-hidden="true"></div>
    </footer>

    <TuningSheet :open="sheet === 'tunings'" @close="sheet = 'none'" />
    <SettingsSheet :open="sheet === 'settings'" @close="sheet = 'none'" />
  </div>
</template>

<style scoped lang="less">
@import './assets/variables.less';

.app {
  height: 100dvh;
  display: flex;
  flex-direction: column;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  overflow: hidden;
}

.stage {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: clamp(16px, 4dvh, 40px);
  padding: 8px 10px;
}

.foot {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 16px 12px;
}

.switches {
  display: grid;
  /* the mode switch carries the longest label (CHROMATIC) */
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.7fr);
  gap: 10px;
  width: 100%;
  max-width: calc(var(--col) - 32px);
  margin: 0 auto;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.hint {
  font-size: 12px;
  line-height: 1.3;
  color: var(--ink-3);
  text-align: center;
  text-wrap: balance;
}

.wave-space {
  height: 56px;
}

@media @compact-h {
  .wave-space {
    height: 0;
  }
}
</style>
