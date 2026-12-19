<script setup lang="ts">
import { computed } from 'vue'
import { useSettings } from '../stores/settings'
import { useTuner } from '../stores/tuner'
import { stringNumber } from '../music/tunings'
import NoteName from './ui/NoteName.vue'

const settings = useSettings()
const tuner = useTuner()

const strings = computed(() =>
  settings.tuning.pitches.map((pitch, i) => {
    const current = tuner.reading.stringIndex === i && tuner.reading.targetPitch != null
    const live = current && tuner.reading.hasPitch
    return {
      i,
      pitch,
      num: stringNumber(settings.tuning, i),
      tuned: tuner.tuned[i] ?? false,
      current,
      state: !live ? 'idle' : tuner.confirmed ? 'done' : tuner.reading.side,
    }
  }),
)
</script>

<template>
  <ol class="strings" :style="{ '--count': strings.length }" aria-label="Strings">
    <li
      v-for="s in strings"
      :key="s.i"
      class="str"
      :class="[`is-${s.state}`, { tuned: s.tuned, current: s.current }]"
      :aria-current="s.current ? 'true' : undefined"
    >
      <span class="num" aria-hidden="true">{{ s.num }}</span>
      <span class="chip">
        <NoteName :pitch="s.pitch" :octave="false" />
      </span>
      <span class="mark" aria-hidden="true"></span>
      <span class="sr-only">string {{ s.num }}{{ s.tuned ? ', tuned' : '' }}</span>
    </li>
  </ol>
</template>

<style scoped lang="less">
@import '../assets/variables.less';

.strings {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(var(--count), minmax(0, 1fr));
  gap: 4px;
  padding: 10px 14px 0;
  max-width: var(--col);
  width: 100%;
  margin: 0 auto;
}

.str {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  --c: var(--ink-3);
}

.num {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-3);
}

.chip {
  width: 100%;
  max-width: 48px;
  aspect-ratio: 1;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 1.5px solid var(--line);
  font-size: 17px;
  font-weight: 700;
  color: var(--ink-2);
  transition: border-color @dur-fast @ease-out, color @dur-fast @ease-out, background @dur-fast @ease-out;
}

.mark {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: transparent;
  transition: background @dur @ease-out;
}

.tuned .mark {
  background: var(--tune);
}

.tuned .chip {
  color: var(--ink);
}

.current .chip {
  color: var(--ink);
  border-color: var(--ink-3);
}

.is-flat .chip {
  border-color: var(--flat);
}

.is-sharp .chip {
  border-color: var(--sharp);
}

.is-in .chip {
  border-color: var(--tune);
}

.is-done .chip {
  border-color: var(--tune);
  background: var(--tune);
  color: var(--tune-ink);
}

@media @compact-h {
  .strings {
    padding-top: 4px;
  }

  .chip {
    max-width: 40px;
    font-size: 15px;
  }
}
</style>
