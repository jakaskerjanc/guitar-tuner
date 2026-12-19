<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const props = defineProps<{ title: string; open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const dlg = ref<HTMLDialogElement | null>(null)

watch(
  () => props.open,
  async (open) => {
    await nextTick()
    const d = dlg.value
    if (!d) return
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
  },
)

function onBackdrop(e: MouseEvent) {
  if (e.target === dlg.value) emit('close')
}
</script>

<template>
  <dialog ref="dlg" class="sheet" :aria-label="title" @close="emit('close')" @click="onBackdrop">
    <div class="panel">
      <header class="head">
        <h2>{{ title }}</h2>
        <button type="button" class="close" aria-label="Close" @click="emit('close')">
          <X :size="20" :stroke-width="2" />
        </button>
      </header>
      <div class="body">
        <slot />
      </div>
    </div>
  </dialog>
</template>

<style scoped lang="less">
@import '../../assets/variables.less';

.sheet {
  margin: auto auto 0;
  width: 100%;
  max-width: 520px;
  max-height: min(86dvh, 760px);
  padding: 0;
  border: none;
  background: transparent;
  color: var(--ink);
  overflow: visible;

  &::backdrop {
    background: rgb(0 0 0 / 0.72);
  }

  &[open] {
    animation: rise @dur @ease-out;
  }

  &[open]::backdrop {
    animation: fade @dur @ease-out;
  }
}

.panel {
  display: flex;
  flex-direction: column;
  max-height: min(86dvh, 760px);
  background: var(--sheet);
  border: 1px solid var(--line);
  border-bottom: none;
  border-radius: 20px 20px 0 0;
  padding-bottom: env(safe-area-inset-bottom);
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 12px 6px 22px;

  h2 {
    font-size: 17px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
}

.close {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--ink-2);
  transition: color @dur-fast @ease-out, background @dur-fast @ease-out;

  &:hover {
    color: var(--ink);
    background: var(--raise-2);
  }
}

.body {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 12px 22px 22px;
  /* soft edges so scrolled rows fade under the header instead of being sliced */
  mask-image: linear-gradient(to bottom, transparent 0, transparent 4px, #000 28px, #000 calc(100% - 20px), transparent 100%);
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
}

@media @wide {
  .sheet {
    margin: auto;
  }

  .panel {
    border-bottom: 1px solid var(--line);
    border-radius: 20px;
  }
}

@keyframes rise {
  from {
    transform: translateY(24px);
    opacity: 0;
  }
}

@keyframes fade {
  from {
    opacity: 0;
  }
}
</style>
