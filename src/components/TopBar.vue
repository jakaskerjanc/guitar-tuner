<script setup lang="ts">
import { ref } from 'vue'
import { useTunerStore } from '../stores/tuner'
import { INSTRUMENT_IDS, TUNINGS } from '../utils/tunings'
import type { InstrumentId } from '../types/tuner'

const store = useTunerStore()
const settingsOpen = ref(false)

function onInstrument(e: Event) {
  store.setInstrument((e.target as HTMLSelectElement).value as InstrumentId)
}
</script>

<template>
  <header class="topbar">
    <div class="tb-inst">
      <select :value="store.instrument" @change="onInstrument">
        <option v-for="id in INSTRUMENT_IDS" :key="id" :value="id">
          {{ TUNINGS[id].label }}
        </option>
      </select>
      <button
        class="auto-btn"
        :class="{ on: store.mode === 'chromatic' }"
        :aria-pressed="store.mode === 'chromatic'"
        @click="store.toggleAuto()"
      >
        Auto
      </button>
    </div>

    <div class="tb-right">
      <div class="tb-settings">
        <button
          class="settings-btn"
          :class="{ on: settingsOpen }"
          aria-label="settings"
          @click="settingsOpen = !settingsOpen"
        >
          ⚙
        </button>
        <div v-if="settingsOpen" class="settings-pop">
          <div class="settings-row">
            <span>Reference pitch</span>
            <div class="tb-hz">
              <button class="tb-step" aria-label="lower reference" @click="store.stepRefA(-1)">–</button>
              <span class="tb-hz-val">{{ store.refA }}<small>Hz</small></span>
              <button class="tb-step" aria-label="raise reference" @click="store.stepRefA(1)">+</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.topbar {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  padding: 18px 22px;
  border-bottom: 1px solid var(--line);
}

.tb-inst {
  display: flex;
  align-items: center;
  gap: 8px;

  select {
    appearance: none;
    background: var(--panel);
    color: var(--fg);
    border: 1px solid var(--line);
    border-radius: 9px;
    padding: 8px 30px 8px 13px;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: -0.01em;
    cursor: pointer;
    background-image: linear-gradient(45deg, transparent 50%, var(--muted) 50%),
      linear-gradient(135deg, var(--muted) 50%, transparent 50%);
    background-position: calc(100% - 16px) 52%, calc(100% - 11px) 52%;
    background-size: 5px 5px, 5px 5px;
    background-repeat: no-repeat;
  }
}

.auto-btn {
  padding: 7px 13px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  letter-spacing: 0.01em;
  transition: @transition-fast;
  white-space: nowrap;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: transparent;

  &.on {
    background: var(--fg);
    color: var(--bg);
    border-color: var(--fg);
  }
}

.tb-right {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}

.tb-settings {
  position: relative;
}

.settings-btn {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  font-size: 15px;
  display: grid;
  place-items: center;
  transition: @transition-fast;

  &:hover,
  &.on {
    color: var(--fg);
    border-color: var(--muted);
  }
}

.settings-pop {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 11px;
  padding: 12px 14px;
  box-shadow: 0 12px 30px -10px rgba(0, 0, 0, 0.35);
  z-index: 20;
  min-width: 190px;
}

.settings-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
}

.tb-hz {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tb-step {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  border: 1px solid var(--line);
  color: var(--muted);
  font-size: 16px;
  line-height: 1;
  display: grid;
  place-items: center;
  transition: @transition-fast;

  &:hover {
    color: var(--fg);
    border-color: var(--muted);
  }
}

.tb-hz-val {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;

  small {
    font-size: 11px;
    font-weight: 600;
    color: var(--muted);
    margin-left: 4px;
    font-family: @font-mono;
  }
}

@media (max-width: 480px) {
  .topbar {
    padding: 16px;
    gap: 10px;
  }

  .tb-inst select {
    font-size: 12px;
    padding: 7px 24px 7px 10px;
    background-position: right 8px center, right 8px center;
  }

  .auto-btn {
    padding: 7px 10px;
    font-size: 11px;
  }

  .settings-btn {
    width: 30px;
    height: 30px;
    font-size: 13px;
  }
}
</style>
