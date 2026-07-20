<script setup lang="ts">
import { useTunerStore } from './stores/tuner'
import { useAudioInput } from './composables/useAudioInput'
import { usePitchDetector } from './composables/usePitchDetector'
import TopBar from './components/TopBar.vue'
import StartOverlay from './components/StartOverlay.vue'
import ModeStrip from './components/ModeStrip.vue'
import StringSelector from './components/StringSelector.vue'
import FaceRail from './components/FaceRail.vue'

const store = useTunerStore()
const { analyserNode, start } = useAudioInput()
usePitchDetector(analyserNode)
</script>

<template>
  <div class="app">
    <div class="screen">
      <TopBar />

      <main class="stage">
        <FaceRail v-if="store.isListening" />
        <StartOverlay v-else :status="store.permissionState" @start="start" />
      </main>

      <ModeStrip />
      <StringSelector />
    </div>
  </div>
</template>

<style scoped lang="less">
.app {
  width: 100%;
  height: 100dvh;
}

.screen {
  width: 100%;
  height: 100%;
  background: var(--bg);
  color: var(--fg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.stage {
  flex: 1;
  display: grid;
  place-items: center;
  min-height: 0;
  padding: 16px 22px;
  overflow: hidden;
}

@media (max-width: 480px) {
  .stage {
    padding: 10px 16px;
  }
}
</style>
