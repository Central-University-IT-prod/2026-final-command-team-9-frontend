<template>
  <div class="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-[#020617] via-[#020617] to-yellow-900/40 text-emerald-50 px-3 py-2 overflow-hidden">
    <div class="pointer-events-none absolute -top-24 -left-10 h-52 w-52 rounded-full bg-yellow-400/22 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-emerald-400/18 blur-3xl" />

    <div class="relative z-10 mx-auto flex min-h-[calc(100vh-16px)] w-full max-w-lg flex-col gap-4 pb-24 animate-page-in">
      <header class="space-y-2">
        <h1 class="text-[24px] font-semibold leading-tight">
          Рейтинг
        </h1>
        <p class="text-xs text-emerald-100/80">
          Сезонный рейтинг по XP (задачи, победы/поражения). Общий — по трофеям (MMR) и званию.
        </p>
        <!-- Твой рейтинг: скелетон только пока грузится профиль, макс 4 с — потом показываем данные -->
        <div
          class="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-yellow-300/50 bg-black/40 px-3 py-2 text-[12px] min-h-[40px]"
        >
          <template v-if="showProfileSkeleton">
            <div class="h-4 w-24 rounded bg-slate-700/60 animate-pulse" />
            <div class="h-4 w-16 rounded bg-slate-700/50 animate-pulse" />
          </template>
          <template v-else>
            <span class="text-emerald-200/90">
              Трофеи (MMR): <strong class="text-yellow-200">{{ myTrophies.toLocaleString('ru-RU') }}</strong>
              <span v-if="myLeague" class="text-emerald-300/80"> · {{ myLeague }}</span>
            </span>
            <span v-if="mySeasonXp != null" class="text-yellow-200/95">
              Сезон: <strong class="text-yellow-200">{{ mySeasonXp }}</strong> XP
            </span>
          </template>
        </div>
      </header>

      <!-- Текущий сезон -->
      <section
        v-if="!seasonLoading && currentSeason"
        class="rounded-[22px] border border-yellow-300/70 bg-gradient-to-br from-yellow-300/20 via-yellow-900/40 to-black/90 px-4 py-4 space-y-2"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <h2 class="text-sm font-semibold text-yellow-200">
              Текущий сезон
            </h2>
            <p class="text-[13px] text-emerald-100/95">
              {{ currentSeason.name }}
            </p>
          </div>
          <button
            type="button"
            class="text-[10px] px-2 py-1 rounded-full border border-yellow-300/70 text-yellow-100/95 bg-black/40 hover:bg-yellow-300/15 transition"
            @click="seasonInfoOpen = true"
          >
            Меню сезона
          </button>
        </div>
        <p class="text-[11px] text-emerald-200/80">
          {{ formatDateRange(currentSeason.starts_at, currentSeason.ends_at) }}
        </p>
        <p v-if="timeLeft" class="text-[11px] text-yellow-200/90">
          Осталось до конца: {{ timeLeft }}
        </p>
        <p class="text-[11px] text-emerald-300/80 mt-1">
          XP за победу +15, за поражение +3; за клейм заданий: daily +10, weekly +30, seasonal +100, bank +20.
        </p>
        <p class="text-[11px] text-yellow-200/80 mt-1 border-t border-yellow-300/30 pt-1.5">
          Призовые тиры по итогам сезона: топ-1, топ-3, топ-10, топ-50, топ-100 (осколки и/или карта).
        </p>
      </section>

      <!-- Забрать награду (межсезонье) — показываем только после загрузки сезона, чтобы не мигало -->
      <section
        v-if="!seasonLoading && canClaimSeasonReward"
        class="rounded-[22px] border border-amber-400/70 bg-amber-900/30 px-4 py-4"
      >
        <p class="text-sm text-amber-100/95 mb-2">
          Доступна награда за прошлый сезон ({{ seasonRewardType }}).
        </p>
        <button
          type="button"
          class="w-full rounded-xl py-2.5 text-sm font-semibold bg-amber-400/90 text-black hover:bg-amber-300 transition disabled:opacity-50"
          :disabled="claimingReward"
          @click="onClaimSeasonReward"
        >
          {{ claimingReward ? 'Загрузка…' : 'Забрать награду' }}
        </button>
      </section>

      <!-- Награда уже получена в этом межсезонье -->
      <section
        v-else-if="!seasonLoading && seasonRewardClaimed && claimedSeasonRewardText"
        class="rounded-[22px] border border-emerald-400/70 bg-emerald-900/20 px-4 py-4"
      >
        <p class="text-sm text-emerald-100/95 font-semibold">
          Награда получена
        </p>
        <p class="text-[11px] text-emerald-200/85 mt-1">
          {{ claimedSeasonRewardText }}
        </p>
      </section>

      <!-- Табы: сначала Сезон, вторая — Общий -->
      <div class="flex gap-1 rounded-xl border border-yellow-300/50 bg-black/40 p-1 shrink-0">
        <button
          type="button"
          class="flex-1 rounded-lg px-3 py-2 text-[12px] font-medium transition"
          :class="tab === 'season' ? 'bg-yellow-300/90 text-black' : 'text-emerald-100/80 hover:bg-yellow-300/20'"
          @click="tab = 'season'"
        >
          Сезон
        </button>
        <button
          type="button"
          class="flex-1 rounded-lg px-3 py-2 text-[12px] font-medium transition"
          :class="tab === 'global' ? 'bg-yellow-300/90 text-black' : 'text-emerald-100/80 hover:bg-yellow-300/20'"
          @click="tab = 'global'"
        >
          Общий
        </button>
      </div>

      <!-- Таблица лидеров (скелетон при загрузке) -->
      <section class="flex-1 rounded-[22px] border border-yellow-300/60 bg-black/60 overflow-hidden">
        <template v-if="loading">
          <div class="p-4 space-y-2">
            <div v-for="i in 8" :key="i" class="flex gap-2 items-center">
              <div class="h-6 w-6 rounded bg-slate-700/60 animate-pulse shrink-0" />
              <div class="h-4 flex-1 max-w-[120px] rounded bg-slate-700/50 animate-pulse" />
              <div class="h-4 w-12 rounded bg-slate-700/50 animate-pulse" />
            </div>
          </div>
        </template>
        <div v-else-if="tableRows.length === 0" class="p-6 text-center text-[12px] text-emerald-200/80">
          Нет данных
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-left text-[12px]">
            <thead>
              <tr class="border-b border-yellow-300/40 text-emerald-200/90">
                <th class="py-2 px-2 font-medium w-10">#</th>
                <th class="py-2 px-2 font-medium">Игрок</th>
                <th class="py-2 px-2 font-medium text-right">
                  {{ tab === 'season' ? 'XP сезона' : 'MMR' }}
                </th>
                <th v-if="tab === 'global'" class="py-2 px-2 font-medium w-20">Звание</th>
                <th class="py-2 px-2 font-medium w-16 text-right">Побед</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in tableRows"
                :key="row.user_id"
                :class="[
                  'border-b border-slate-700/50',
                  row.isMe ? 'bg-yellow-400/15' : '',
                ]"
              >
                <td class="py-2 px-2 font-medium text-yellow-200/95">{{ row.rank }}</td>
                <td class="py-2 px-2 truncate max-w-[120px]" :title="row.display_name || row.displayName">
                  {{ row.display_name || row.displayName || row.username || row.userName || '—' }}
                </td>
                <td class="py-2 px-2 text-right font-medium">
                  {{ tab === 'season' ? (row.season_xp ?? row.trophies ?? 0) : (row.trophies ?? 0).toLocaleString('ru-RU') }}
                </td>
                <td v-if="tab === 'global'" class="py-2 px-2 text-emerald-200/80 text-[11px]">
                  {{ row.league || '—' }}
                </td>
                <td class="py-2 px-2 text-right text-emerald-200/80">{{ row.wins ?? 0 }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- История сезонов -->
      <section class="space-y-2">
        <h2 class="text-sm font-semibold text-yellow-200/95">
          История сезонов
        </h2>
        <div v-if="seasonHistoryLoading" class="text-[12px] text-emerald-200/70">
          Загрузка…
        </div>
        <div v-else-if="seasonHistory.length === 0" class="text-[11px] text-emerald-200/60">
          Пока нет завершённых сезонов
        </div>
        <div v-else class="flex flex-col gap-2">
          <div
            v-for="s in seasonHistory"
            :key="s.id"
            class="rounded-xl border border-slate-600/60 bg-slate-900/50 px-3 py-2.5 text-[11px] space-y-0.5"
          >
            <p class="font-medium text-emerald-100/95">{{ s.name }}</p>
            <p class="text-emerald-200/70">
              {{ formatDate(s.starts_at) }} — {{ formatDate(s.ends_at || s.ended_at) }}
            </p>
            <p v-if="s.total_matches_played != null || s.active_players != null" class="text-emerald-300/60">
              Матчей: {{ s.total_matches_played ?? '—' }} · Игроков: {{ s.active_players ?? '—' }}
              <span v-if="s.top_player_xp != null"> · Топ XP: {{ s.top_player_xp }}</span>
            </p>
          </div>
        </div>
      </section>

      <!-- Меню текущего сезонного рейтинга -->
      <div
        v-if="seasonInfoOpen && currentSeason"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
        @click.self="seasonInfoOpen = false"
      >
        <div class="w-full max-w-md rounded-3xl bg-[#020617]/98 border border-yellow-300/70 shadow-[0_24px_60px_rgba(0,0,0,0.9)] p-5 space-y-3">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h2 class="text-sm font-semibold text-yellow-200">
                Текущий сезон
              </h2>
              <p class="text-[13px] text-emerald-100/95">
                {{ currentSeason.name }}
              </p>
            </div>
            <button
              type="button"
              class="text-[10px] px-2 py-1 rounded-full bg-slate-900/80 border border-slate-600/80 text-emerald-100"
              @click="seasonInfoOpen = false"
            >
              Закрыть
            </button>
          </div>

          <div class="text-[11px] space-y-1.5 text-emerald-200/85">
            <p>
              Период: {{ formatDateRange(currentSeason.starts_at, currentSeason.ends_at) }}
            </p>
            <p v-if="timeLeft">
              До конца сезона осталось: <span class="text-yellow-200/95 font-semibold">{{ timeLeft }}</span>
            </p>
            <p v-if="mySeasonRow">
              Твой текущий сезонный ранг: <span class="text-yellow-200/95 font-semibold">#{{ mySeasonRow.rank ?? '—' }}</span>
              · XP сезона: <span class="text-yellow-200/95 font-semibold">{{ mySeasonRow.season_xp ?? mySeasonXp ?? 0 }}</span>
            </p>
          </div>

          <div class="mt-2 space-y-1.5 text-[11px] text-emerald-200/80">
            <p class="font-semibold text-yellow-200/90">
              Как набирается сезонный рейтинг
            </p>
            <p>
              Победа: +15 XP, поражение: +3 XP. Задачи: ежедневные +10, еженедельные +30, сезонные +100, банковские +20 XP.
            </p>
            <p class="mt-1">
              Призовые места: топ-1, топ-3, топ-10, топ-50 и топ-100 получают сезонные награды (осколки и/или особую карту).
            </p>
          </div>
        </div>
      </div>

      <!-- Попап банковской награды за сезон -->
      <div
        v-if="seasonBankOffer"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
        @click.self="seasonBankOffer = null"
      >
        <div class="w-full max-w-md rounded-3xl bg-[#020617]/98 border border-emerald-400/80 shadow-[0_24px_60px_rgba(0,0,0,0.9)] p-5 space-y-3">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs uppercase tracking-[0.18em] text-emerald-300/80">
                Банковская награда за сезон
              </p>
              <h2 class="mt-1 text-sm font-semibold text-emerald-50">
                {{ seasonBankOffer.title || seasonBankOffer.name || 'Предложение от банка' }}
              </h2>
            </div>
            <button
              type="button"
              class="text-[10px] px-2 py-1 rounded-full bg-slate-900/80 border border-slate-600/80 text-emerald-100"
              @click="seasonBankOffer = null"
            >
              Закрыть
            </button>
          </div>

          <p v-if="seasonBankOffer.offer_type" class="text-[11px] text-emerald-200/80">
            Тип: {{ seasonBankOffer.offer_type }}
          </p>

          <div v-if="seasonBankOffer.payload?.promo_code" class="mt-1 space-y-1 text-[11px] text-emerald-100/85">
            <p>Промокод: <span class="font-semibold text-yellow-200">{{ seasonBankOffer.payload.promo_code }}</span></p>
            <button
              type="button"
              class="rounded-lg px-2.5 py-1 text-[10px] font-semibold bg-emerald-600/90 text-black hover:bg-emerald-500 active:scale-[0.97]"
              @click="navigator.clipboard?.writeText(seasonBankOffer.payload.promo_code).catch(() => {})"
            >
              Скопировать промокод
            </button>
          </div>

          <div class="mt-3 flex flex-col gap-2">
            <button
              v-if="seasonBankOffer.payload?.deep_link"
              type="button"
              class="w-full rounded-xl bg-emerald-400/95 py-2 text-[12px] font-semibold text-black hover:bg-emerald-300 active:scale-[0.97]"
              @click="window.open(seasonBankOffer.payload.deep_link, '_blank')"
            >
              Открыть предложение в банке
            </button>
            <button
              type="button"
              class="w-full rounded-xl border border-slate-600/80 bg-slate-900/80 py-2 text-[11px] font-semibold text-emerald-100/90"
              @click="seasonBankOffer = null"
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
import { computed, ref, onMounted, onUnmounted, watch } from 'vue'
import { fetchLeaderboard, fetchLeaderboardSeason } from '@/api/leaderboard'
import { fetchSeasonCurrent, fetchSeasonHistory, claimSeasonReward } from '@/api/season'
import { useProfileStore } from '@/stores/profileStore'
import { useTutorialManager } from '@/tutorial/TutorialManager.js'
import { showToast } from '@/utils/toast'

const tab = ref('season')
const profileStore = useProfileStore()
const tutorial = useTutorialManager()
let ratingTutorialT = null
const profile = profileStore.profile
const loading = ref(false)
const seasonLoading = ref(true)
const claimingReward = ref(false)
const seasonHistoryLoading = ref(false)

const currentSeason = ref(null)
const seasonHistory = ref([])
const globalItems = ref([])
const seasonItems = ref([])
const seasonInfoOpen = ref(false)
const seasonBankOffer = ref(null)

const myUserId = computed(() => profile.value?.user?.id ?? null)
const myTrophies = computed(() => profile.value?.rating?.trophies ?? 0)
const myLeague = computed(() => profile.value?.rating?.league ?? profile.value?.rating?.league_name ?? null)
const seasonRewardType = computed(() => profile.value?.stats?.season_reward_type ?? null)
const mySeasonXp = computed(() => profile.value?.stats?.season_xp ?? null)

const profileLoading = computed(() => profileStore.loading)
const showProfileSkeleton = computed(() => {
  if (!profileLoading.value) return false
  return !profileSkeletonGiveUp.value
})
const profileSkeletonGiveUp = ref(false)

const seasonRewardClaimed = ref(false)
const claimedSeasonRewardText = ref(null)
const SEASON_REWARD_CLAIMED_KEY = 'tt_season_reward_claimed'
const seasonRewardClaimedByProfile = computed(() => {
  const s = profile.value?.stats ?? {}
  // разные варианты флагов/полей на бэке
  if (s.season_reward_claimed === true) return true
  if (s.season_reward_received === true) return true
  if (typeof s.season_reward_claimed_at === 'string' && s.season_reward_claimed_at) return true
  if (typeof s.season_reward_received_at === 'string' && s.season_reward_received_at) return true
  if (typeof s.season_reward_status === 'string' && s.season_reward_status.toLowerCase() === 'claimed') return true
  return false
})
const canClaimSeasonReward = computed(() => {
  // Межсезонье: currentSeason отсутствует. Показываем кнопку только если:
  // - бэк говорит, что награда доступна (season_reward_type)
  // - мы её ещё не клеймили в этом браузере (persisted)
  let claimedPersisted = false
  try {
    const raw = window.localStorage.getItem(SEASON_REWARD_CLAIMED_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    const type = seasonRewardType.value ?? null
    claimedPersisted = !!(parsed && typeof parsed === 'object' && parsed.claimed && parsed.type && type && parsed.type === type)
  } catch {
    claimedPersisted = false
  }
  return seasonRewardType.value
    && !currentSeason.value
    && !claimingReward.value
    && !seasonRewardClaimed.value
    && !claimedPersisted
    && !seasonRewardClaimedByProfile.value
})

const tableRows = computed(() => {
  const list = tab.value === 'season' ? seasonItems.value : globalItems.value
  const items = list?.items ?? list ?? []
  const uid = myUserId.value
  if (!uid) return items.map((row) => ({ ...row, isMe: false }))
  const uidStr = String(uid)
  return items.map((row) => ({
    ...row,
    isMe: String(row.user_id || row.userId || row.id || '') === uidStr,
  }))
})

const mySeasonRow = computed(() => {
  const uid = myUserId.value
  if (!uid) return null
  const items = seasonItems.value?.items ?? seasonItems.value ?? []
  const uidStr = String(uid)
  return items.find((row) => String(row.user_id || row.userId || row.id || '') === uidStr) || null
})

function formatDate(iso) {
  if (!iso) return '—'
  try {
    const d = new Date(iso)
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
  } catch {
    return iso
  }
}

/** Осталось до переданного конца сезона (ends_at с бэка), до минут */
function formatTimeLeft(endsAt) {
  if (!endsAt) return null
  try {
    let end = new Date(endsAt).getTime()
    const str = String(endsAt).trim()
    if (/^\d{4}-\d{2}-\d{2}$/.test(str) || (str.length <= 10 && str.indexOf('T') < 0 && str.indexOf(' ') < 0)) {
      const d = new Date(str + 'T12:00:00')
      d.setHours(23, 59, 59, 999)
      end = d.getTime()
    }
    const now = Date.now()
    if (end <= now) return '0 мин'
    const s = Math.floor((end - now) / 1000)
    const d = Math.floor(s / 86400)
    const h = Math.floor((s % 86400) / 3600)
    const m = Math.floor((s % 3600) / 60)
    if (d > 0) return `${d} д ${h} ч ${m} мин`
    if (h > 0) return `${h} ч ${m} мин`
    return `${m} мин`
  } catch {
    return null
  }
}

function formatDateRange(startsAt, endsAt) {
  if (!startsAt || !endsAt) return formatDate(startsAt || endsAt) || '—'
  try {
    const start = new Date(startsAt)
    const end = new Date(endsAt)
    const dayS = start.getDate()
    const dayE = end.getDate()
    const monthS = start.toLocaleDateString('ru-RU', { month: 'short' })
    const monthE = end.toLocaleDateString('ru-RU', { month: 'short' })
    const yearS = start.getFullYear()
    const yearE = end.getFullYear()
    if (dayS === dayE && monthS === monthE && yearS === yearE) {
      return `с ${dayS} по ${dayE} ${monthE} ${yearE} г.`
    }
    return `с ${dayS} ${monthS} ${yearS} г. по ${dayE} ${monthE} ${yearE} г.`
  } catch {
    return `${formatDate(startsAt)} — ${formatDate(endsAt)}`
  }
}

const timeLeft = computed(() => {
  const s = currentSeason.value
  if (!s?.ends_at) return null
  return formatTimeLeft(s.ends_at)
})

async function loadCurrentSeason() {
  seasonLoading.value = true
  try {
    const data = await fetchSeasonCurrent()
    console.log('[Рейтинг] GET /season/current ответ:', JSON.stringify(data, null, 2))
    const s = data?.season ?? data?.current_season ?? data
    currentSeason.value = s && typeof s === 'object' && (s.id || s.name || s.starts_at || s.ends_at) ? s : null
    console.log('[Рейтинг] currentSeason после парсинга:', currentSeason.value)
  } catch (e) {
    console.log('[Рейтинг] GET /season/current ошибка:', e)
    currentSeason.value = null
  } finally {
    seasonLoading.value = false
  }
}

async function loadSeasonHistory() {
  seasonHistoryLoading.value = true
  try {
    const data = await fetchSeasonHistory()
    seasonHistory.value = Array.isArray(data) ? data : (data?.items ?? data?.seasons ?? [])
  } catch {
    seasonHistory.value = []
  } finally {
    seasonHistoryLoading.value = false
  }
}

async function loadLeaderboards() {
  loading.value = true
  try {
    const [glob, sea] = await Promise.all([
      fetchLeaderboard({ limit: 100 }).catch(() => ({ items: [] })),
      fetchLeaderboardSeason({ limit: 100 }).catch(() => ({ items: [] })),
    ])
    globalItems.value = Array.isArray(glob) ? { items: glob } : (glob && typeof glob === 'object' ? glob : { items: [] })
    seasonItems.value = Array.isArray(sea) ? { items: sea } : (sea && typeof sea === 'object' ? sea : { items: [] })
  } catch (e) {
    console.error('Не удалось загрузить рейтинг', e)
    globalItems.value = { items: [] }
    seasonItems.value = { items: [] }
  } finally {
    loading.value = false
  }
}

async function onClaimSeasonReward() {
  if (!canClaimSeasonReward.value) return
  claimingReward.value = true
  try {
    const res = await claimSeasonReward()
    const title = res?.reward?.title ?? res?.tier ?? 'Награда'
    const shards = res?.shards_awarded ?? 0
    const xp = res?.season_xp_earned ?? res?.reward?.season_xp ?? res?.season_xp
    const card = res?.reward?.card
    const parts = [`${title}: +${shards} ⬡`]
    if (xp != null && xp > 0) parts.push(`+${xp} XP (сезон)`)
    if (card?.name) parts.push(`карта «${card.name}»`)
    const text = parts.join('. ')
    showToast(text)
    claimedSeasonRewardText.value = text
    const offer = res?.bank_offer ?? res?.reward?.bank_offer ?? null
    if (offer) seasonBankOffer.value = offer
    seasonRewardClaimed.value = true
    try {
      window.localStorage.setItem(
        SEASON_REWARD_CLAIMED_KEY,
        JSON.stringify({ claimed: true, type: seasonRewardType.value ?? null, at: new Date().toISOString(), text }),
      )
    } catch {
      // ignore
    }
    await profileStore.refreshProfile()
  } catch (e) {
    const status = e?.response?.status
    const msg = e?.response?.data?.message ?? e?.message ?? 'Не удалось забрать награду'
    // если бэк говорит "уже получено" — фиксируем состояние и прячем кнопку
    const lower = String(msg).toLowerCase()
    if (status === 409 || lower.includes('already') || lower.includes('claimed') || lower.includes('получ') || lower.includes('забран')) {
      const text = 'Награда уже получена.'
      seasonRewardClaimed.value = true
      claimedSeasonRewardText.value = claimedSeasonRewardText.value ?? text
      try {
        window.localStorage.setItem(
          SEASON_REWARD_CLAIMED_KEY,
          JSON.stringify({ claimed: true, type: seasonRewardType.value ?? null, at: new Date().toISOString(), text: claimedSeasonRewardText.value ?? text }),
        )
      } catch {}
      showToast(text)
    } else {
      showToast(msg)
    }
  } finally {
    claimingReward.value = false
  }
}

onMounted(() => {
  profileStore.refreshProfile()
  // восстановить статус клейма из localStorage (чтобы кнопка не возвращалась после перезагрузки)
  try {
    const raw = window.localStorage.getItem(SEASON_REWARD_CLAIMED_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (parsed && typeof parsed === 'object' && parsed.claimed) {
      seasonRewardClaimed.value = true
      claimedSeasonRewardText.value = typeof parsed.text === 'string' ? parsed.text : claimedSeasonRewardText.value
    }
  } catch {
    // ignore
  }
  const t = setTimeout(() => {
    profileSkeletonGiveUp.value = true
  }, 4000)
  onUnmounted(() => clearTimeout(t))
  if (tutorial.tutorialEnabled) {
    ratingTutorialT = setTimeout(() => tutorial.trigger('rating_intro'), 500)
  }
})

watch(
  () => seasonRewardClaimedByProfile.value,
  (claimed) => {
    if (!claimed) return
    // если бэк уже считает награду полученной — прячем кнопку
    seasonRewardClaimed.value = true
    if (!claimedSeasonRewardText.value) claimedSeasonRewardText.value = 'Награда уже получена.'
    try {
      window.localStorage.setItem(
        SEASON_REWARD_CLAIMED_KEY,
        JSON.stringify({ claimed: true, type: seasonRewardType.value ?? null, at: new Date().toISOString(), text: claimedSeasonRewardText.value }),
      )
    } catch {}
  },
  { immediate: true },
)

onUnmounted(() => {
  if (ratingTutorialT) clearTimeout(ratingTutorialT)
})

loadCurrentSeason()
loadSeasonHistory()
loadLeaderboards()
</script>

<style scoped>
.animate-page-in {
  animation: page-in 0.4s ease-out;
}
@keyframes page-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
