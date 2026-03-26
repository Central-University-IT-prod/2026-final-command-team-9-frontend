<template>
  <div
    class="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-[#020617] via-[#020617] to-yellow-900/40 text-emerald-50 px-3 py-2 overflow-hidden"
  >
    <div class="pointer-events-none absolute -top-24 -left-10 h-52 w-52 rounded-full bg-yellow-400/22 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-emerald-400/18 blur-3xl" />

    <div class="relative z-10 mx-auto flex min-h-[calc(100vh-16px)] w-full max-w-lg flex-col gap-5 animate-page-in">
      <header class="space-y-2">
        <h1 class="text-[24px] font-semibold leading-tight">
          Задачи
        </h1>
        <p class="text-xs text-emerald-100/80">
          Выполняй задания ограниченного времени и получай награды.
        </p>
      </header>

      <!-- список задач -->
      <section
          class="mt-4 rounded-[26px] border border-yellow-300/70 bg-black/60 px-3.5 py-4 overflow-y-auto pb-24"
      >
        <!-- скелетон загрузки -->
        <div
          v-if="loadingTasks"
          class="space-y-4 animate-pulse"
        >
          <div
            v-for="n in 3"
            :key="`task-skeleton-${n}`"
            class="rounded-[22px] border border-slate-700/80 bg-slate-900/80 px-4 py-5 space-y-3.5"
          >
            <div class="space-y-2">
              <div class="h-3 w-24 rounded bg-slate-800/80" />
              <div class="h-3 w-40 rounded bg-slate-800/70" />
              <div class="h-3 w-32 rounded bg-slate-800/60" />
            </div>
            <div class="h-2 w-full rounded-full bg-slate-800/70" />
          </div>
        </div>

        <div
          v-else-if="visibleTasks.length === 0"
          class="flex h-full items-center justify-center text-center text-[12px] text-emerald-100/80 px-4"
        >
          Для этого раздела пока нет задач. Зайди позже!
        </div>

        <div
          v-else
          class="flex flex-col gap-5"
        >
          <article
            v-for="task in visibleTasks"
            :key="task.id"
            :class="[
              'mt-5 rounded-[22px] border px-4 py-5 space-y-3.5 relative',
              task.type === 'bank'
                ? 'border-sky-400/70 bg-gradient-to-br from-sky-500/15 via-slate-900/80 to-slate-950 shadow-[0_0_26px_rgba(56,189,248,0.2)]'
                : 'border-yellow-300/80 bg-gradient-to-br from-yellow-300/18 via-yellow-300/6 to-slate-950 shadow-[0_0_26px_rgba(250,204,21,0.25)]',
            ]"
          >
            <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <div class="space-y-2">
                <p
                  :class="[
                    'text-[11px] uppercase tracking-[0.16em]',
                    task.type === 'bank' ? 'text-sky-300/95' : 'text-emerald-400/85',
                  ]"
                >
                  {{ typeLabel(task.type) }}
                </p>
                <h2 class="text-[13px] font-semibold leading-snug break-words">
                  {{ task.title }}
                </h2>
                <p class="text-[11px] text-emerald-100/85 leading-snug">
                  {{ task.description }}
                </p>
              </div>

              <div class="flex flex-col items-start gap-1 text-left text-[10px] sm:items-end sm:text-right">
                <span
                  :class="[
                    'inline-flex items-center rounded-full px-2 py-0.5 border text-[10px]',
                    statusPillClass(task.status),
                  ]"
                >
                  {{ statusLabel(task.status) }}
                </span>
                <span
                  v-if="task.expires_at"
                  class="text-emerald-200/70"
                >
                  до {{ formatExpires(task.expires_at) }}
                </span>
              </div>
            </div>

            <!-- прогресс -->
            <div class="mb-1 h-8 space-y-1.5">
              <div class="flex items-center justify-between text-[11px] text-emerald-100/85">
                <span>
                  Прогресс
                </span>
                <span>
                  {{ task.progress_current }} / {{ task.progress_target }}
                </span>
              </div>
              <div class="relative h-1.5 overflow-hidden rounded-full bg-emerald-900/70">
                <div
                  class="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-400 via-emerald-300 to-yellow-300 transition-[width] duration-500"
                  :style="{ width: progressPercent(task) + '%' }"
                />
              </div>
            </div>

            <!-- награда + кнопка (для не-банка или банк completed/claimed) -->
            <div class="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <div class="flex flex-wrap items-center gap-1.5 text-[11px] text-emerald-100/90 mt-0.5">
                <span class="text-emerald-200/80">
                  Награда:
                </span>
                <template v-if="rewardItems(task).length">
                  <span
                    v-for="(item, idx) in rewardItems(task)"
                    :key="idx"
                    :class="item.class"
                    class="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px]"
                  >
                    <span v-if="item.icon" class="text-xs">{{ item.icon }}</span>
                    <span>{{ item.text }}</span>
                  </span>
                </template>
                <span v-else class="text-emerald-300/70">
                  —
                </span>
              </div>

              <button
                v-if="!(task.type === 'bank' && task.status === 'active')"
                type="button"
                class="shrink-0 rounded-2xl px-3 py-1.5 text-[11px] font-semibold transition"
                :class="claimButtonClass(task)"
                :disabled="!canClaim(task)"
                @click="onClaimClick(task)"
              >
                {{ claimLabel(task) }}
              </button>
            </div>

            <!-- банк, активное: отдельный блок «Выполнить и забрать» (мок) -->
            <div
              v-if="task.type === 'bank' && task.status === 'active'"
              class="mt-4 rounded-xl border border-sky-400/50 bg-sky-950/50 px-3 py-3"
            >
              <p class="text-[10px] text-sky-300/80 mb-2">
                Платёжное задание (мок): отметь выполнение и забери награду.
              </p>
              <button
                type="button"
                class="w-full rounded-xl px-4 py-2.5 text-[12px] font-semibold transition bg-sky-500/90 border border-sky-400/80 text-white hover:bg-sky-500 active:scale-[0.98] disabled:opacity-50"
                :disabled="bankTaskCompleting === task.id"
                @click="onCompleteAndClaimBank(task)"
              >
                {{ bankTaskCompleting === task.id ? 'Выполняем…' : 'Выполнить и забрать награду' }}
              </button>
            </div>
          </article>
        </div>
      </section>

  <!-- попап банковского предложения за задание -->
  <div
    v-if="bankOfferModal"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
    @click.self="bankOfferModal = null"
  >
    <div class="w-full max-w-md rounded-3xl bg-[#020617]/98 border border-emerald-400/80 shadow-[0_24px_60px_rgba(0,0,0,0.9)] p-5 space-y-3">
      <div class="flex items-start justify-between gap-3">
        <div>
          <p class="text-xs uppercase tracking-[0.18em] text-emerald-300/80">
            Банковское предложение
          </p>
          <h2 class="mt-1 text-sm font-semibold text-emerald-50">
            {{ bankOfferModal.title || bankOfferModal.name || 'Предложение от банка' }}
          </h2>
        </div>
        <button
          type="button"
          class="text-[10px] px-2 py-1 rounded-full bg-slate-900/80 border border-slate-600/80 text-emerald-100"
          @click="bankOfferModal = null"
        >
          Закрыть
        </button>
      </div>

      <p v-if="bankOfferModal.offer_type" class="text-[11px] text-emerald-200/80">
        Тип: {{ bankOfferModal.offer_type }}
      </p>

      <div v-if="bankOfferModal.payload?.promo_code" class="mt-1 space-y-1 text-[11px] text-emerald-100/85">
        <p>Промокод: <span class="font-semibold text-yellow-200">{{ bankOfferModal.payload.promo_code }}</span></p>
        <button
          type="button"
          class="rounded-lg px-2.5 py-1 text-[10px] font-semibold bg-emerald-600/90 text-black hover:bg-emerald-500 active:scale-[0.97]"
          @click="navigator.clipboard?.writeText(bankOfferModal.payload.promo_code).catch(() => {})"
        >
          Скопировать промокод
        </button>
      </div>

      <div class="mt-3 flex flex-col gap-2">
        <button
          v-if="bankOfferModal.payload?.deep_link"
          type="button"
          class="w-full rounded-xl bg-emerald-400/95 py-2 text-[12px] font-semibold text-black hover:bg-emerald-300 active:scale-[0.97]"
          @click="window.open(bankOfferModal.payload.deep_link, '_blank')"
        >
          Открыть предложение в банке
        </button>
        <button
          type="button"
          class="w-full rounded-xl border border-slate-600/80 bg-slate-900/80 py-2 text-[11px] font-semibold text-emerald-100/90"
          @click="bankOfferModal = null"
        >
          Понятно
        </button>
      </div>
    </div>
  </div>

    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { fetchTasks, claimTask, completeBankTask } from '@/api/tasks'
import { useProfileStore } from '@/stores/profileStore'
import { useTutorialManager } from '@/tutorial/TutorialManager.js'

const TASKS_PROGRESS_KEY = 'tt_tasks_progress'

function loadTasksProgress() {
  try {
    const raw = window.localStorage.getItem(TASKS_PROGRESS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function saveTaskProgress(task) {
  if (!task?.id) return
  try {
    const saved = loadTasksProgress()
    const target = task.progress_target ?? 1
    const current = task.progress_current ?? 0
    const isFull = current >= target || task.status === 'completed' || task.status === 'claimed'
    if (!isFull) return
    saved[task.id] = {
      progress_current: Math.max(current, target),
      progress_target: target,
      status: task.status === 'claimed' ? 'claimed' : 'completed',
    }
    window.localStorage.setItem(TASKS_PROGRESS_KEY, JSON.stringify(saved))
  } catch {
    // ignore
  }
}

const tasks = ref([])
const bankOfferModal = ref(null)
const tutorial = useTutorialManager()
const toast = ref(null)
const bankTaskCompleting = ref(null)
const loadingTasks = ref(true)
const { refreshProfile } = useProfileStore()

// Порядок: 1) выполненные (готовы забрать) → 2) таски в процессе (по убыванию прогресса) → 3) завершённые (claimed) → 4) просроченные
const visibleTasks = computed(() => {
  const priority = (t) => {
    if (t.status === 'completed') return 0
    if (t.status === 'active') return 1
    if (t.status === 'claimed') return 2
    if (t.status === 'expired') return 3
    return 4
  }
  const progressValue = (t) => {
    const target = t.progress_target || 1
    return (t.progress_current ?? 0) / target
  }
  return [...tasks.value].sort((a, b) => {
    const pa = priority(a)
    const pb = priority(b)
    if (pa !== pb) return pa - pb
    if (a.status === 'active' && b.status === 'active') {
      return progressValue(b) - progressValue(a)
    }
    return 0
  })
})

function typeLabel(type) {
  if (type === 'bank') return 'Задание от банка'
  if (type === 'weekly') return 'Еженедельная задача'
  if (type === 'seasonal') return 'Сезонная задача'
  if (type === 'achievement') return 'Достижение'
  return 'Ежедневная задача'
}

function statusLabel(status) {
  if (status === 'completed') return 'Готово к получению'
  if (status === 'claimed') return 'Награда получена'
  if (status === 'expired') return 'Просрочено'
  return 'Активно'
}

function statusPillClass(status) {
  if (status === 'completed') {
    return 'border-yellow-300/80 bg-yellow-300/10 text-yellow-100'
  }
  if (status === 'claimed') {
    return 'border-emerald-500/80 bg-emerald-500/10 text-emerald-100'
  }
  if (status === 'expired') {
    return 'border-red-500/70 bg-red-500/10 text-red-100'
  }
  return 'border-emerald-700/80 bg-emerald-900/60 text-emerald-100'
}

function progressPercent(task) {
  if (!task.progress_target) return 0
  const value = (task.progress_current / task.progress_target) * 100
  return Math.max(0, Math.min(100, Math.round(value)))
}

function formatExpires(iso) {
  try {
    const date = new Date(iso)
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${hours}:${minutes}`
  } catch {
    return ''
  }
}

function canClaim(task) {
  return task.status === 'completed'
}

function claimLabel(task) {
  if (task.status === 'claimed') return 'Получено'
  if (task.status === 'completed') return 'Забрать'
  return 'В процессе'
}

function claimButtonClass(task) {
  if (task.status === 'claimed') {
    return 'bg-emerald-900/80 border border-emerald-600/80 text-emerald-200 cursor-default'
  }
  if (task.status === 'completed') {
    return 'bg-yellow-300 text-black border border-yellow-300 shadow-[0_0_16px_rgba(250,204,21,0.8)] active:scale-[0.97]'
  }
  if (task.status === 'expired') {
    return 'bg-slate-800/80 border border-slate-700/80 text-slate-300/80 cursor-default'
  }
  return 'bg-emerald-700/90 border border-emerald-500/80 text-emerald-50 opacity-75 cursor-default'
}

/** XP за клейм по типу задания (если бэк не присылает season_xp в reward) */
const XP_BY_TASK_TYPE = { daily: 10, weekly: 30, seasonal: 100, bank: 20 }

function formatBankOfferShort(offer) {
  if (!offer || typeof offer !== 'object') return null
  const title = offer.title ?? offer.name ?? null
  if (title) return String(title)
  const t = String(offer.offer_type ?? '').toLowerCase()
  if (t === 'cashback') return 'Кэшбек от банка'
  if (t === 'discount') return 'Скидка от банка'
  if (t === 'subscription') return 'Подписка от банка'
  if (t === 'promo_code') return 'Промокод от банка'
  if (t === 'partner_gift') return 'Подарок партнёра'
  return 'Банковское предложение'
}

/** Парсит task.reward: осколки и XP рядом наравне с наградой */
function rewardItems(task) {
  const r = task?.reward
  const type = task?.type
  const items = []
  const hasShards = r && typeof r === 'object' && r.shards != null && r.shards > 0
  const xpValue = (r && typeof r === 'object' && r.season_xp != null && r.season_xp > 0)
    ? r.season_xp
    : (type && XP_BY_TASK_TYPE[type])
  if (hasShards) {
    items.push({
      text: `Осколки: ${r.shards}`,
      icon: '⬡',
      class: 'bg-yellow-300/10 border-yellow-300/70 text-yellow-200',
    })
  }
  if (xpValue != null && xpValue > 0) {
    items.push({
      text: `XP: ${xpValue}`,
      icon: '📈',
      class: 'bg-amber-500/10 border-amber-400/70 text-amber-100',
    })
  }
  const rewardCard = r?.card ?? r?.reward?.card ?? null
  if (rewardCard) {
    let cardLabel = typeof rewardCard === 'object' && rewardCard !== null
      ? (rewardCard.name ?? rewardCard.title ?? rewardCard.id ?? rewardCard.card_id ?? 'Карта')
      : (typeof rewardCard === 'string' ? rewardCard : 'Карта')

    // В списке задач не пишем «рандом», а более понятно обозначаем случайную карту
    if (typeof cardLabel === 'string' && /рандом/i.test(cardLabel)) {
      cardLabel = 'Случайная карта'
    }

    items.push({
      text: cardLabel,
      icon: '🃏',
      class: 'bg-amber-500/10 border-amber-400/70 text-amber-100',
    })
  }
  if (r?.booster) {
    const name = String(r.booster).replace(/^itm_booster_/i, '') || 'Бустер'
    items.push({
      text: name,
      icon: '📦',
      class: 'bg-emerald-500/10 border-emerald-400/70 text-emerald-100',
    })
  }
  const offer =
    task?.bank_offer
    ?? task?.chosen_reward?.bank_offer
    ?? task?.chosenReward?.bank_offer
    ?? r?.bank_offer
    ?? r?.chosen_reward?.bank_offer
    ?? r?.chosenReward?.bank_offer
    ?? r?.reward?.bank_offer
    ?? null
  const offerText = formatBankOfferShort(offer)
  if (offerText) {
    items.push({
      text: offerText,
      icon: '🏦',
      class: 'bg-sky-500/10 border-sky-400/70 text-sky-100',
    })
  }
  return items
}

/** Форматирует награду из ответа claim для отображения в toast (осколки и XP сезона в попапе) */
function formatClaimReward(res, task) {
  const parts = []
  const r = res?.reward ?? res?.result ?? res
  if (r?.shards != null && r.shards > 0) parts.push(`+${r.shards} ⬡`)
  const xpFromRes = res?.season_xp_earned ?? r?.season_xp ?? res?.season_xp ?? r?.xp ?? res?.xp
  const xp = xpFromRes != null && xpFromRes > 0 ? xpFromRes : (task && XP_BY_TASK_TYPE[task.type])
  if (xp != null && xp > 0) parts.push(`+${xp} XP (сезон)`)
  const cardFromRes = r?.card ?? res?.card ?? r?.reward?.card ?? (Array.isArray(r?.cards) ? r.cards[0] : null)
  if (cardFromRes) {
    const card = cardFromRes
    const cardName = typeof card === 'object' && card !== null
      ? (card.name ?? card.title ?? card.id ?? card.card_id)
      : (typeof card === 'string' ? card : null)
    parts.push(cardName ? `карта «${cardName}»` : 'карта')
  }
  if (r?.booster) parts.push('бустер')
  const offer = res?.bank_offer ?? r?.bank_offer ?? r?.reward?.bank_offer ?? null
  const offerText = formatBankOfferShort(offer)
  if (offerText) parts.push(offerText)
  return parts.length ? parts.join(', ') : 'Награда получена'
}

/** Банк: выполнить (мок) и сразу забрать награду */
async function onCompleteAndClaimBank(task) {
  if (task.type !== 'bank' || task.status !== 'active') return
  bankTaskCompleting.value = task.id
  const target = task.progress_target ?? 1
  tasks.value = tasks.value.map((t) => {
    if (t.id !== task.id) return t
    const updated = { ...t, progress_current: target }
    saveTaskProgress({ ...updated, status: 'completed' })
    return updated
  })
  try {
    await completeBankTask(task.id)
    const res = await claimTask(task.id)
    tasks.value = tasks.value.map((t) => {
      if (t.id !== task.id) return t
      const updated = { ...t, progress_current: target, progress_target: target, status: 'claimed' }
      saveTaskProgress(updated)
      return updated
    })
    showRewardToast(formatClaimReward(res, task))
    const offer = res?.bank_offer ?? res?.reward?.bank_offer ?? null
    if (offer) bankOfferModal.value = offer
    refreshProfile()
  } catch (e) {
    console.error('Не удалось выполнить и забрать награду за банковское задание', e)
  } finally {
    bankTaskCompleting.value = null
  }
}

async function onClaimClick(task) {
  if (!canClaim(task)) return
  try {
    const res = await claimTask(task.id)
    const target = task.progress_target ?? 1
    tasks.value = tasks.value.map((t) => {
      if (t.id !== task.id) return t
      const updated = { ...t, progress_current: target, progress_target: target, status: 'claimed' }
      saveTaskProgress(updated)
      return updated
    })
    showRewardToast(formatClaimReward(res, task))
    const offer = res?.bank_offer ?? res?.reward?.bank_offer ?? null
    if (offer) bankOfferModal.value = offer
    refreshProfile()
  } catch (e) {
    console.error('Не удалось забрать награду за задание', e)
  }
}

function showRewardToast(text) {
  // локальная обёртка вокруг глобального тоста, чтобы сохранить текст «Получено»
  import('@/utils/toast').then(({ showToast }) => {
    showToast(`Получено: ${text}`)
  })
}

async function loadTasks() {
  try {
    const data = await fetchTasks()
    let list = Array.isArray(data.items) ? data.items : []
    const saved = loadTasksProgress()
    tasks.value = list.map((t) => {
      const s = saved[t.id]
      const target = t.progress_target ?? 1
      const fromApi = { ...t }
      if (s && (s.status === 'claimed' || s.progress_current >= (s.progress_target ?? target))) {
        fromApi.progress_current = s.progress_current ?? target
        fromApi.progress_target = s.progress_target ?? t.progress_target ?? 1
        fromApi.status = s.status ?? (s.progress_current >= target ? 'completed' : t.status)
      }
      if (fromApi.status === 'claimed' || (fromApi.progress_current >= fromApi.progress_target && fromApi.progress_target > 0))
        saveTaskProgress(fromApi)
      return fromApi
    })
  } catch (e) {
    console.error('Не удалось загрузить задачи', e)
    tasks.value = []
  } finally {
    loadingTasks.value = false
  }
}

onMounted(() => {
  loadTasks()
  if (tutorial.tutorialEnabled) setTimeout(() => tutorial.trigger('tasks_intro'), 500)
})
</script>

