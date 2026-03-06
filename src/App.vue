<script setup lang="ts">
import { useTunerStore } from './stores/tuner'
import { useAudioInput } from './composables/useAudioInput'
import { usePitchDetector } from './composables/usePitchDetector'
import { GUITAR_STRINGS } from './utils/guitarStrings'
import TunerMeter from './components/TunerMeter.vue'
import StringSelector from './components/StringSelector.vue'
import NoteDisplay from './components/NoteDisplay.vue'
import StartButton from './components/StartButton.vue'
import CentsDisplay from './components/CentsDisplay.vue'

const store = useTunerStore()
const { analyserNode, start, stop } = useAudioInput()
usePitchDetector(analyserNode)

</script>

<template>
  <div class="app">
    <header>
      <h1>Guitar Tuner</h1>
    </header>

    <main>
      <TunerMeter
        :cents="store.isListening ? store.centsDeviation : null"
        :is-in-tune="store.tuningStatus === 'in-tune'"
      />

      <NoteDisplay
        :detected-note="store.isListening ? store.detectedNoteName : null"
        :target-note="store.targetString.note"
        :cents-deviation="store.isListening ? store.centsDeviation : null"
      />

      <CentsDisplay
        :cents="store.isListening && store.detectionConfidence > 0.3 ? store.centsDeviation : null"
      />

      <StringSelector
        :strings="GUITAR_STRINGS"
        :active-index="store.targetStringIndex"
        :auto-detect="store.isAutoDetect"
        @select="store.setTargetString"
        @toggle-auto-detect="store.toggleAutoDetect"
      />

      <StartButton
        :permission-state="store.permissionState"
        :is-listening="store.isListening"
        @start="start"
        @stop="stop"
      />
    </main>
  </div>
</template>

<style>
/* Global reset */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  background: #0f0f1a;
  color: #e2e8f0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  min-height: 100dvh;
  -webkit-font-smoothing: antialiased;
}
</style>

<style scoped>
.app {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

header {
  padding: 1.25rem 1rem 0.75rem;
  text-align: center;
  border-bottom: 1px solid #1e1e30;
}

h1 {
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: #94a3b8;
}

main {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  padding: 2rem 1rem;
}
</style>
