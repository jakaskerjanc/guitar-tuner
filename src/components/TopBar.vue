<script setup lang="ts">
import { ChevronDown, Settings } from 'lucide-vue-next'
import { useSettings } from '../stores/settings'
import { shiftLabel } from '../music/labels'

const settings = useSettings()
const emit = defineEmits<{ tunings: []; settings: [] }>()
</script>

<template>
  <header class="top">
    <button type="button" class="cal" :aria-label="`A4 ${settings.a4} Hz, reference pitch settings`" aria-haspopup="dialog" @click="emit('settings')">
      <span class="cal-in">
        <span class="cal-label">A4</span>
        <span class="cal-val">{{ settings.a4 }}</span>
        <span class="unit">Hz</span>
      </span>
    </button>

    <button
      type="button"
      class="tuning"
      :class="{ 'has-shift': settings.shift !== 0 }"
      :aria-label="`${settings.tuning.family} ${settings.tuning.name}${settings.shift ? ', ' + shiftLabel(settings.shift) : ''}, change tuning`"
      aria-haspopup="dialog"
      @click="emit('tunings')"
    >
      <span class="fam">{{ settings.tuning.family }}</span>
      <span class="name">{{ settings.tuning.name }}</span>
      <span class="short">{{ settings.tuning.short }}</span>
      <span v-if="settings.shift" class="shift">{{ shiftLabel(settings.shift) }}</span>
      <ChevronDown class="chev" :size="18" :stroke-width="2" aria-hidden="true" />
    </button>

    <button type="button" class="icon" aria-label="Settings" aria-haspopup="dialog" @click="emit('settings')">
      <Settings :size="20" :stroke-width="1.75" />
    </button>
  </header>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.top {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  max-width: var(--col);
  margin: 0 auto;
  padding: 8px 10px 0;
}

.cal,
.tuning,
.icon {
  min-height: 44px;
  border-radius: var(--pill);
  transition: background @dur-fast @ease-out, color @dur-fast @ease-out;

  &:hover {
    background: var(--raise);
  }
}

.cal {
  display: flex;
  align-items: center;
  padding: 0 12px;
}

.cal-in {
  display: flex;
  align-items: baseline;
  gap: 4px;
  line-height: 1;
}

.cal-label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--ink-3);
}

.cal-val {
  font-size: 17px;
  font-weight: 600;
}

.unit {
  font-size: 12px;
  color: var(--ink-3);
}

.tuning {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0 12px;
}

.fam {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-3);
  flex-shrink: 0;
}

.name {
  font-size: 17px;
  line-height: 1;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shift {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--cue);
  border: 1px solid color-mix(in oklch, var(--cue) 45%, transparent);
  border-radius: var(--pill);
  padding: 2px 8px;
}

.short {
  display: none;
  font-size: 17px;
  font-weight: 600;
  white-space: nowrap;
}

@media (max-width: 420px) {
  .tuning.has-shift {
    .fam,
    .name {
      display: none;
    }

    .short {
      display: inline;
    }
  }
}

.chev {
  flex-shrink: 0;
  color: var(--ink-3);
}

.icon {
  width: 44px;
  display: grid;
  place-items: center;
  color: var(--ink-2);

  &:hover {
    color: var(--ink);
  }
}
</style>
