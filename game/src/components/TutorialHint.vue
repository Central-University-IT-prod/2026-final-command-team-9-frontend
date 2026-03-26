<template>
  <Teleport to="body">
    <Transition name="hint">
      <div
        v-if="hintData"
        class="fixed bottom-24 z-[90] left-1/2 -translate-x-1/2 w-full max-w-lg px-4"
      >
        <div class="rounded-2xl border border-yellow-300/60 bg-slate-900/95 backdrop-blur px-4 py-3 shadow-lg">
          <p class="text-xs font-semibold text-yellow-200/95 mb-0.5">
            {{ hintData.title }}
          </p>
          <p class="text-[11px] text-emerald-200/90 leading-snug">
            {{ hintData.text }}
          </p>
          <div class="mt-3 flex justify-end">
            <button
              type="button"
              class="rounded-lg px-3 py-1.5 text-xs font-semibold bg-yellow-400/80 text-black hover:bg-yellow-300 transition"
              @click="onClose"
            >
              Понятно
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  hint: { type: Object, default: null },
})
const emit = defineEmits(['close'])

const hintData = computed(() => {
  const h = props.hint
  if (!h) return null
  if (h && typeof h === 'object' && 'value' in h && h.value != null) return h.value
  return h
})

function onClose() {
  emit('close')
}
</script>

<style scoped>
.hint-enter-active {
  transition: opacity 0.35s cubic-bezier(0.34, 1.56, 0.64, 1),
    transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.hint-leave-active {
  transition: opacity 0.25s ease-out, transform 0.25s ease-out;
}
.hint-enter-from {
  opacity: 0;
  transform: translateY(32px) scale(0.92);
}
.hint-leave-to {
  opacity: 0;
  transform: translateY(-12px) scale(0.98);
}
</style>
