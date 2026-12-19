<script setup lang="ts">
import { computed } from 'vue'
import { noteName } from '../../music/tunings'

const props = withDefaults(defineProps<{ pitch: number; octave?: boolean; inline?: boolean }>(), {
  octave: true,
  inline: false,
})
const n = computed(() => noteName(props.pitch))
</script>

<template>
  <span class="nn" :class="{ inline }" :aria-label="n.letter + (n.sharp ? ' sharp ' : ' ') + (octave ? n.octave : '')"
    ><span class="l" aria-hidden="true">{{ n.letter }}</span
    ><svg v-if="n.sharp" class="acc" viewBox="0 0 12 18" aria-hidden="true">
      <path d="M4.2 1.5v15M7.8 1.5v15" />
      <path class="bar" d="M1.2 7.4 10.8 5.2M1.2 12.8 10.8 10.6" /></svg
    ><span v-if="octave" class="oct" aria-hidden="true">{{ n.octave }}</span></span
  >
</template>

<style scoped>
.nn {
  display: inline-flex;
  align-items: baseline;
  white-space: nowrap;
}

/* Authored sharp: the UI face has no U+266F, and a fallback glyph breaks the weight. */
.acc {
  align-self: flex-start;
  width: 0.36em;
  height: 0.54em;
  margin: 0.06em 0 0 0.05em;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  overflow: visible;
}

.acc .bar {
  stroke-width: 3;
}

.oct {
  font-size: 0.42em;
  margin-left: 0.06em;
  font-weight: 500;
  color: var(--ink-3);
}

/* In running text the octave is an ordinary digit */
.inline .oct {
  font-size: 1em;
  margin-left: 0;
  font-weight: inherit;
  color: inherit;
}
</style>
