<template>
  <nav
    class="grid grid-cols-5 items-center gap-1 rounded-2xl bg-black/70 px-2 py-2 border border-yellow-400/70 backdrop-blur-xl"
  >
    <button
      type="button"
      class="flex flex-col items-center gap-1 text-[9px] min-w-0"
      :class="active === 'battle' ? 'font-medium text-yellow-300' : 'text-emerald-100/80'"
      @click="go('home')"
    >
      <span
        class="h-7 w-7 rounded-xl flex items-center justify-center text-xs font-bold shadow-[0_0_14px_rgba(250,204,21,0.9)]"
        :class="active === 'battle' ? 'bg-yellow-300 text-black' : 'bg-yellow-900/60 border border-yellow-400/70 text-yellow-200'"
      >
        ⚔
      </span>
      <span class="whitespace-nowrap">Бой</span>
    </button>

    <button
      type="button"
      class="flex flex-col items-center gap-1 text-[9px] min-w-0"
      :class="active === 'deck' ? 'font-medium text-yellow-300' : 'text-emerald-100/80'"
      @click="go('deck')"
    >
      <span
        class="h-7 w-7 rounded-xl flex items-center justify-center text-xs"
        :class="active === 'deck' ? 'bg-yellow-300 text-black shadow-[0_0_14px_rgba(250,204,21,0.9)]' : 'bg-yellow-900/60 border border-yellow-400/70 text-emerald-100/80'"
      >
        🃏
      </span>
      <span class="whitespace-nowrap">Колода</span>
    </button>

    <button
      type="button"
      class="flex flex-col items-center gap-1 text-[9px] min-w-0"
      :class="active === 'tasks' ? 'font-medium text-yellow-300' : 'text-emerald-100/80'"
      @click="go('tasks')"
    >
      <span
        class="h-7 w-7 rounded-xl flex items-center justify-center text-xs"
        :class="active === 'tasks' ? 'bg-yellow-300 text-black shadow-[0_0_14px_rgba(250,204,21,0.9)]' : 'bg-yellow-900/60 border border-yellow-400/70 text-emerald-100/80'"
      >
        ✓
      </span>
      <span class="whitespace-nowrap">Задачи</span>
    </button>

    <button
      type="button"
      class="flex flex-col items-center gap-1 text-[9px] min-w-0"
      :class="active === 'store' ? 'font-medium text-yellow-300' : 'text-emerald-100/80'"
      @click="go('store')"
    >
      <span
        class="h-7 w-7 rounded-xl flex items-center justify-center text-xs"
        :class="active === 'store' ? 'bg-yellow-300 text-black shadow-[0_0_14px_rgba(250,204,21,0.9)]' : 'bg-yellow-900/60 border border-yellow-400/70 text-emerald-100/80'"
      >
        ₿
      </span>
      <span class="whitespace-nowrap">Магазин</span>
    </button>

    <button
      type="button"
      class="flex flex-col items-center gap-1 text-[9px] min-w-0"
      :class="active === 'leaderboard' ? 'font-medium text-yellow-300' : 'text-emerald-100/80'"
      @click="go('leaderboard')"
    >
      <span
        class="h-7 w-7 rounded-xl flex items-center justify-center text-xs"
        :class="active === 'leaderboard' ? 'bg-yellow-300 text-black shadow-[0_0_14px_rgba(250,204,21,0.9)]' : 'bg-yellow-900/60 border border-yellow-400/70 text-emerald-100/80'"
      >
        🏆
      </span>
      <span class="whitespace-nowrap">Рейтинг</span>
    </button>

  </nav>
</template>

<script setup>
import { useRouter } from 'vue-router'

const props = defineProps({
  active: {
    type: String,
    default: 'battle',
  },
})

const router = useRouter()

function go(name) {
  if (name) {
    router.push({ name })
  }
}
</script>

