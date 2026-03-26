<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4"
      @click.self="emit('decline')"
    >
      <div
        class="w-full max-w-sm rounded-2xl border border-yellow-300/70 bg-gradient-to-b from-slate-900 to-slate-950 p-6 shadow-xl"
        @click.stop
      >
        <h2 class="text-lg font-semibold text-emerald-50 mb-1">
          Пройти обучение?
        </h2>
        <p class="text-sm text-emerald-200/90 mb-6">
          Хочешь пройти короткое обучение по боевке?
        </p>
        <div class="flex gap-3">
          <button
            type="button"
            class="flex-1 rounded-xl py-2.5 text-sm font-semibold bg-yellow-400/90 text-black hover:bg-yellow-300 transition"
            @click="emit('accept')"
          >
            Да
          </button>
          <button
            type="button"
            class="flex-1 rounded-xl py-2.5 text-sm font-semibold border border-slate-500 text-slate-300 hover:bg-slate-800/80 transition"
            @click="emit('decline')"
          >
            Нет
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
const emit = defineEmits(['accept', 'decline'])
</script>
