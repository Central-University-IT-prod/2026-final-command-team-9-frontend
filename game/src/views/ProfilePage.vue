<template>
  <div class="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-[#020617] via-slate-950 to-[#020617] text-emerald-50 px-3 py-2 overflow-hidden">
    <div class="pointer-events-none absolute -top-24 -left-10 h-52 w-52 rounded-full bg-yellow-400/18 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-emerald-400/12 blur-3xl" />

    <div class="relative z-10 mx-auto flex min-h-[calc(100vh-16px)] w-full max-w-lg flex-col gap-4 pb-24 animate-page-in">
      <header class="space-y-2">
        <h1 class="text-[24px] font-semibold leading-tight">Профиль</h1>
        <p class="text-xs text-emerald-100/80">
          История боёв и прогресс игрока.
        </p>
      </header>

      <!-- вкладки -->
      <div class="flex gap-1 rounded-xl border border-yellow-300/50 bg-black/40 p-1 shrink-0">
        <button
          type="button"
          class="flex-1 rounded-lg px-3 py-2 text-[12px] font-medium transition"
          :class="tab === 'history' ? 'bg-yellow-300/90 text-black' : 'text-emerald-100/80 hover:bg-yellow-300/20'"
          @click="tab = 'history'"
        >
          История боёв
        </button>
        <button
          type="button"
          class="flex-1 rounded-lg px-3 py-2 text-[12px] font-medium transition"
          :class="tab === 'stats' ? 'bg-yellow-300/90 text-black' : 'text-emerald-100/80 hover:bg-yellow-300/20'"
          @click="tab = 'stats'"
        >
          Статистика
        </button>
      </div>

      <!-- контент -->
      <section class="flex-1 rounded-[26px] border border-yellow-300/70 bg-black/60 px-3.5 py-3 overflow-y-auto pb-24 min-h-0">
        <!-- HISTORY -->
        <div v-if="tab === 'history'">
          <div v-if="loadingHistory" class="space-y-3 animate-pulse">
            <div v-for="n in 4" :key="n" class="rounded-2xl border border-slate-700/80 bg-slate-900/80 px-4 py-4 space-y-2">
              <div class="h-3 w-28 rounded bg-slate-800/80" />
              <div class="h-3 w-44 rounded bg-slate-800/70" />
              <div class="h-3 w-36 rounded bg-slate-800/60" />
            </div>
          </div>

          <div v-else-if="historyItems.length === 0" class="py-12 text-center text-[12px] text-emerald-100/80">
            История боёв пока пустая.
          </div>

          <div v-else class="flex flex-col gap-3">
            <article
              v-for="m in historyItems"
              :key="m.match_id"
              class="rounded-2xl border px-4 py-4"
              :class="m.won ? 'border-emerald-400/70 bg-emerald-500/10' : 'border-red-400/60 bg-red-500/10'"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="text-[10px] uppercase tracking-wider text-emerald-200/70">
                    {{ modeLabel(m.mode) }}
                  </p>
                  <p class="text-[13px] font-semibold truncate">
                    {{ m.won ? 'Победа' : 'Поражение' }}
                    <span class="text-emerald-100/70 font-normal">
                      · vs {{ m.opponent_display_name || m.opponent_user_id || '—' }}
                    </span>
                  </p>
                  <p class="text-[11px] text-emerald-200/70 mt-1">
                    {{ formatDateTime(m.created_at) }}
                  </p>
                </div>
                <div class="text-right shrink-0">
                  <p class="text-[11px] font-semibold" :class="m.trophies_delta >= 0 ? 'text-yellow-200' : 'text-red-200'">
                    {{ trophiesDeltaText(m.trophies_delta) }}
                  </p>
                  <p class="text-[10px] text-emerald-200/70 mt-1">
                    ⬡ +{{ m.shards_earned ?? 0 }}
                  </p>
                </div>
              </div>

              <div class="mt-3 flex items-center justify-between gap-2 text-[10px] text-emerald-200/80">
                <span class="truncate">
                  Трофеи: {{ m.trophies_before ?? '—' }} → {{ m.trophies_after ?? '—' }}
                </span>
                <span class="truncate">
                  Осколки: {{ m.shards_before ?? '—' }} → {{ m.shards_after ?? '—' }}
                </span>
              </div>
            </article>

            <button
              v-if="canLoadMore"
              type="button"
              class="mt-2 w-full rounded-xl border border-yellow-300/70 bg-yellow-300/10 py-2 text-[12px] font-semibold text-yellow-100 hover:bg-yellow-300/15"
              :disabled="loadingMore"
              @click="loadMore()"
            >
              {{ loadingMore ? 'Загрузка…' : 'Показать ещё' }}
            </button>
          </div>
        </div>

        <!-- STATS -->
        <div v-else class="space-y-4">
          <div class="rounded-2xl border border-yellow-300/60 bg-gradient-to-br from-yellow-300/10 via-slate-950 to-black/80 px-4 py-4">
            <p class="text-[11px] text-emerald-200/80">
              Прогресс по трофеям (MMR)
            </p>
            <p class="text-[13px] font-semibold text-yellow-100 mt-1">
              {{ trophies.toLocaleString('ru-RU') }} трофеев
              <span class="text-emerald-200/70 font-normal">· {{ leagueLabel }}</span>
            </p>

            <div class="mt-3">
              <div class="flex items-center justify-between text-[10px] text-emerald-200/70">
                <span>Новичок</span>
                <span>Бронза</span>
                <span>Серебро</span>
                <span>Золото</span>
                <span>Платина</span>
                <span>Легенда</span>
              </div>
              <div class="mt-2 h-2 rounded-full bg-slate-800/80 overflow-hidden">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-emerald-400 via-yellow-300 to-amber-400 transition-[width] duration-500"
                  :style="{ width: progressPct + '%' }"
                />
              </div>
              <div class="mt-2 flex items-center justify-between text-[10px] text-emerald-200/70">
                <span>0</span>
                <span>100</span>
                <span>500</span>
                <span>1500</span>
                <span>3000</span>
                <span>5000+</span>
              </div>
            </div>
          </div>

          <!-- карточка общей статистики из profile.stats (PlayerStatsOut) -->
          <div class="rounded-2xl border border-slate-700/70 bg-slate-900/60 px-4 py-4 text-[11px] text-emerald-200/80 space-y-3">
            <div class="flex items-baseline justify-between gap-2">
              <p class="font-semibold text-emerald-100/95">
                Общая статистика
              </p>
              <p v-if="totalGames > 0" class="text-emerald-300/80">
                {{ totalGames }} матчей
              </p>
            </div>

            <div class="rounded-2xl border border-yellow-300/50 bg-black/40 px-3 py-3">
              <p class="text-[10px] uppercase tracking-[0.18em] text-emerald-300/75">
                Любимая карта
              </p>
              <div v-if="favoriteCardLoading" class="mt-2 h-16 rounded-xl bg-slate-800/70 animate-pulse" />
              <div v-else-if="!favoriteCard" class="mt-2 text-[11px] text-emerald-200/60">
                Пока нет данных
              </div>
              <div v-else class="mt-2 flex items-center gap-3">
                <div class="relative aspect-[3/4] w-16 rounded-xl overflow-hidden border border-yellow-300/60 bg-slate-900/80 shrink-0">
                  <img
                    v-if="favoriteCardImageUrl"
                    :src="favoriteCardImageUrl"
                    :alt="favoriteCard.name"
                    class="absolute inset-0 w-full h-full object-cover"
                  >
                  <div
                    v-else
                    class="absolute inset-0 flex items-center justify-center text-2xl bg-slate-900"
                  >
                    🃏
                  </div>
                  <CardPowerDiamond
                    v-if="favoriteCard.top != null"
                    :top="favoriteCard.top"
                    :right="favoriteCard.right"
                    :bottom="favoriteCard.bottom"
                    :left="favoriteCard.left"
                    size="sm"
                  />
                </div>
                <div class="min-w-0">
                  <p class="text-[12px] font-semibold text-emerald-50 truncate">
                    {{ favoriteCard.name }}
                  </p>
                  <p class="text-[10px] text-emerald-200/70 mt-0.5">
                    Редкость: {{ favoriteCard.rarity }}
                  </p>
                  <p v-if="favoriteCard.appearances != null" class="text-[10px] text-emerald-300/80 mt-0.5">
                    Сыграно матчей с этой картой: {{ favoriteCard.appearances }}
                  </p>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <div class="rounded-xl bg-slate-900/80 border border-emerald-500/50 px-3 py-2 space-y-0.5">
                <p class="text-[10px] text-emerald-300/75">Победы</p>
                <p class="text-[13px] font-semibold text-emerald-200">
                  {{ wins }}
                  <span v-if="winRatePct !== null" class="text-[10px] font-normal text-emerald-200/75">
                    ({{ winRatePct }}%)
                  </span>
                </p>
              </div>
              <div class="rounded-xl bg-slate-900/80 border border-red-500/60 px-3 py-2 space-y-0.5">
                <p class="text-[10px] text-red-200/80">Поражения</p>
                <p class="text-[13px] font-semibold text-red-200">
                  {{ losses }}
                </p>
              </div>
              <div class="rounded-xl bg-slate-900/80 border border-yellow-400/60 px-3 py-2 space-y-0.5">
                <p class="text-[10px] text-yellow-200/85">Текущая серия</p>
                <p class="text-[13px] font-semibold text-yellow-200">
                  {{ currentStreak }}
                </p>
              </div>
              <div class="rounded-xl bg-slate-900/80 border border-emerald-400/60 px-3 py-2 space-y-0.5">
                <p class="text-[10px] text-emerald-200/85">Осколки всего</p>
                <p class="text-[13px] font-semibold text-emerald-100">
                  {{ shards }}
                </p>
              </div>
            </div>

            <div class="mt-1 grid grid-cols-2 gap-2">
              <div class="rounded-xl bg-slate-900/80 border border-amber-400/70 px-3 py-2 space-y-0.5">
                <p class="text-[10px] text-amber-200/85">XP текущего сезона</p>
                <p class="text-[13px] font-semibold text-amber-200">
                  {{ seasonXp }}
                </p>
              </div>
              <div class="rounded-xl bg-slate-900/80 border border-sky-400/70 px-3 py-2 space-y-0.5">
                <p class="text-[10px] text-sky-200/85">Процент побед</p>
                <p class="text-[13px] font-semibold" :class="winRatePct !== null ? 'text-emerald-200' : 'text-slate-300'">
                  {{ winRatePct !== null ? winRatePct + '%' : '—' }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useProfileStore } from '@/stores/profileStore'
import { fetchMatchHistory } from '@/api/matches'
import { fetchMyStatistics } from '@/api/users'
import { fetchCard } from '@/api/cards'
import CardPowerDiamond from '@/components/CardPowerDiamond.vue'

const tab = ref('history')
const profileStore = useProfileStore()
const profile = profileStore.profile

const trophies = computed(() => profile.value?.rating?.trophies ?? 0)
const leagueLabel = computed(() => profile.value?.rating?.league_name ?? profile.value?.rating?.league ?? 'Новичок')

const stats = computed(() => profile.value?.stats ?? {})
const totalGames = computed(() => stats.value?.total_games ?? 0)
const wins = computed(() => stats.value?.wins ?? 0)
const losses = computed(() => stats.value?.losses ?? 0)
const winRatePct = computed(() => {
  const v = stats.value?.win_rate
  if (v == null || Number.isNaN(Number(v))) return null
  return Math.round(Number(v) * 1000) / 10 // одна цифра после запятой
})
const currentStreak = computed(() => stats.value?.current_streak ?? 0)
const shards = computed(() => stats.value?.shards ?? 0)
const seasonXp = computed(() => stats.value?.season_xp ?? 0)

const favoriteCard = ref(null)
const favoriteCardLoading = ref(false)

const favoriteCardImageUrl = computed(() => {
  const c = favoriteCard.value
  if (!c || typeof c !== 'object') return null
  return (
    c.image_url
    ?? c.imageUrl
    ?? (c.id
      ? `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(c.id)}&radius=24`
      : null)
  )
})

async function loadFavoriteCard() {
  favoriteCardLoading.value = true
  try {
    const statsRes = await fetchMyStatistics()
    const fav = statsRes?.favorite_card ?? null
    if (!fav || typeof fav !== 'object' || !fav.id) {
      favoriteCard.value = null
      return
    }
    // Подтягиваем полную карту по id, чтобы отрисовать так же, как в колоде/руке
    const cardRes = await fetchCard(fav.id).catch(() => null)
    const base = cardRes?.card ?? cardRes ?? null
    if (!base || typeof base !== 'object') {
      favoriteCard.value = fav
      return
    }
    favoriteCard.value = {
      ...base,
      // appearances приходит только из статистики – сохраняем
      appearances: fav.appearances ?? null,
      // нормализуем поле с картинкой под image_url
      image_url:
        base.image_url
        ?? base.imageUrl
        ?? fav.image_url
        ?? fav.imageUrl
        ?? (fav.id
          ? `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(fav.id)}&radius=24`
          : undefined),
    }
  } finally {
    favoriteCardLoading.value = false
  }
}

const progressPct = computed(() => {
  const t = Math.max(0, Number(trophies.value) || 0)
  // Прогресс по лигам (как в сваггере):
  // 0-99 Новичок, 100-499 Бронза, 500-1499 Серебро, 1500-2999 Золото, 3000-4999 Платина, 5000+ Легенда
  const thresholds = [0, 100, 500, 1500, 3000, 5000]
  if (t >= 5000) return 100
  // найти сегмент
  let seg = 0
  for (let i = 0; i < thresholds.length - 1; i++) {
    if (t >= thresholds[i] && t < thresholds[i + 1]) {
      seg = i
      break
    }
  }
  const start = thresholds[seg]
  const end = thresholds[seg + 1]
  const frac = end > start ? (t - start) / (end - start) : 0
  const segmentsTotal = thresholds.length - 1 // 5 сегментов
  const pos = (seg + frac) / segmentsTotal
  return Math.max(0, Math.min(100, Math.round(pos * 100)))
})

const loadingHistory = ref(true)
const loadingMore = ref(false)
const historyItems = ref([])
const total = ref(0)
const limit = 20
const offset = ref(0)

const canLoadMore = computed(() => historyItems.value.length < (total.value || 0))

function modeLabel(mode) {
  const m = String(mode || '').toLowerCase()
  if (m === 'ranked') return 'Рейтинговый'
  if (m === 'private') return 'С другом'
  return 'Обычный'
}

function trophiesDeltaText(delta) {
  const d = Number(delta || 0)
  const sign = d > 0 ? '+' : ''
  return `${sign}${d} трофеев`
}

function formatDateTime(iso) {
  if (!iso) return '—'
  try {
    const d = new Date(iso)
    return d.toLocaleString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return String(iso)
  }
}

async function loadFirstPage() {
  loadingHistory.value = true
  try {
    const data = await fetchMatchHistory({ limit, offset: 0 })
    const items = data?.items ?? []
    historyItems.value = Array.isArray(items) ? items : []
    total.value = typeof data?.total === 'number' ? data.total : historyItems.value.length
    offset.value = historyItems.value.length
  } catch (e) {
    historyItems.value = []
    total.value = 0
  } finally {
    loadingHistory.value = false
  }
}

async function loadMore() {
  if (loadingMore.value || !canLoadMore.value) return
  loadingMore.value = true
  try {
    const data = await fetchMatchHistory({ limit, offset: offset.value })
    const items = Array.isArray(data?.items) ? data.items : []
    historyItems.value = [...historyItems.value, ...items]
    total.value = typeof data?.total === 'number' ? data.total : total.value
    offset.value = historyItems.value.length
  } catch {
    // ignore
  } finally {
    loadingMore.value = false
  }
}

onMounted(async () => {
  await profileStore.refreshProfile()
  await loadFavoriteCard()
  await loadFirstPage()
})
</script>

<style scoped>
@keyframes page-in {
  0% { opacity: 0; transform: translateY(8px); }
  100% { opacity: 1; transform: translateY(0); }
}
.animate-page-in {
  animation: page-in 0.4s ease-out;
}
</style>

