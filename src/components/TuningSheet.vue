<script setup lang="ts">
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'
import { useSettings } from '../stores/settings'
import { FAMILIES, TUNINGS, noteLabel, tuningById } from '../music/tunings'
import Sheet from './ui/Sheet.vue'
import NoteName from './ui/NoteName.vue'

defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const settings = useSettings()

const groups = computed(() => FAMILIES.map((f) => ({ family: f, items: TUNINGS.filter((t) => t.family === f) })))
const recent = computed(() => settings.recent.map(tuningById).filter((t) => t.id !== settings.tuningId))

const notes = (pitches: readonly number[]) => pitches.map((p) => noteLabel(p, false)).join(' ')

function pick(id: string) {
  settings.selectTuning(id)
  emit('close')
}
</script>

<template>
  <Sheet title="Tuning" :open="open" @close="emit('close')">
    <section v-if="recent.length" class="recent" aria-label="Recently used">
      <h3>Recent</h3>
      <div class="chips">
        <button v-for="t in recent" :key="t.id" type="button" class="chip" @click="pick(t.id)">
          <span class="chip-fam">{{ t.family }}</span> {{ t.name }}
        </button>
      </div>
    </section>

    <section v-for="g in groups" :key="g.family" class="group">
      <h3>{{ g.family }}</h3>
      <ul role="list">
        <li v-for="t in g.items" :key="t.id">
          <button
            type="button"
            class="item"
            :aria-current="t.id === settings.tuningId ? 'true' : undefined"
            @click="pick(t.id)"
          >
            <span class="item-text">
              <span class="item-name">{{ t.name }}</span>
              <span class="item-notes" :aria-label="notes(t.pitches)"
                ><NoteName v-for="(p, i) in t.pitches" :key="i" :pitch="p" :octave="false" aria-hidden="true"
              /></span>
            </span>
            <Check v-if="t.id === settings.tuningId" class="tick" :size="20" :stroke-width="2.25" aria-hidden="true" />
          </button>
        </li>
      </ul>
    </section>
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
  margin: 22px 0 6px;
}

.recent h3 {
  margin-top: 6px;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  min-height: 40px;
  padding: 0 14px;
  border-radius: var(--pill);
  border: 1px solid var(--line);
  font-size: 14px;
  font-weight: 500;
  transition: border-color @dur-fast @ease-out, background @dur-fast @ease-out;

  &:hover {
    border-color: var(--ink-3);
    background: var(--raise);
  }
}

.chip-fam {
  color: var(--ink-3);
}

ul {
  list-style: none;
}

.item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 8px 10px;
  margin: 0 -10px;
  width: calc(100% + 20px);
  border-radius: var(--radius);
  text-align: left;
  transition: background @dur-fast @ease-out;

  &:hover {
    background: var(--raise);
  }

  &[aria-current='true'] {
    background: var(--raise-2);
  }
}

.item-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.item-name {
  font-size: 15px;
  font-weight: 600;
}

.item-notes {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.55em;
  font-size: 13px;
  color: var(--ink-2);
}

.tick {
  color: var(--tune);
  flex-shrink: 0;
}
</style>
