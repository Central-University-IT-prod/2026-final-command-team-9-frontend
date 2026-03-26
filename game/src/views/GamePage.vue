<template>
  <div
    class="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-[#020617] via-slate-950 to-[#020617] text-emerald-50 px-3 py-2 overflow-hidden"
  >
    <div class="pointer-events-none absolute -top-24 -left-10 h-52 w-52 rounded-full bg-yellow-400/18 blur-3xl animate-float" />
    <div class="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-emerald-400/12 blur-3xl animate-float-delayed" />

    <!-- экран поиска соперника -->
      <div
        v-if="status === 'search'"
        class="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#020617]/95 backdrop-blur-sm"
      >
        <div class="w-10 h-10 border-2 border-yellow-300/80 border-t-transparent rounded-full animate-spin" />
        <p class="text-sm text-emerald-100/90">Ищем соперника...</p>
        <p class="text-xs text-emerald-300/60">Подбираем соперника по рейтингу</p>
        <div class="flex flex-col gap-2 mt-2">
          <button
            v-if="searchError"
            type="button"
            class="px-4 py-2 text-sm text-yellow-200 bg-yellow-900/50 rounded-lg hover:bg-yellow-800/50"
            @click="retrySearch"
          >
            Повторить поиск
          </button>
          <button
            type="button"
            class="px-4 py-2 text-xs text-emerald-100/90 rounded-lg border border-emerald-400/70 hover:bg-emerald-900/40"
            @click="cancelSearch"
          >
            Выйти из очереди
          </button>
        </div>
      </div>

      <!-- экран завершения матча (появляется с задержкой) -->
      <div
        v-if="showEndOverlay"
        class="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#020617]/95 backdrop-blur-sm px-4"
      >
        <p class="text-lg font-semibold text-emerald-100 text-center">
          {{ matchWinnerLabel }}
        </p>
        <p class="text-sm text-emerald-300/80 text-center">
          Ты: {{ score.me }} — Соперник: {{ score.opponent }}
        </p>
        <!-- напоминание о режиме в конце боя, по центру над кнопками -->
        <div class="mt-1 max-w-lg w-full flex flex-col items-center gap-1">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-amber-300/80 bg-black/85 px-3 py-1.5 text-[11px] font-semibold text-amber-100"
          >
            <span class="text-[9px] uppercase tracking-[0.2em] text-amber-200/90">
              Режим
            </span>
            <span>{{ currentRulesetShortLabel }}</span>
          </span>
          <span class="text-[10px] text-emerald-100/85 text-center">
            {{ currentRulesetDescription }}
          </span>
        </div>
        <div class="mt-3 flex flex-col gap-2">
          <button
            type="button"
            class="px-6 py-2.5 text-sm font-medium text-black bg-yellow-300 rounded-xl hover:bg-yellow-200 transition-colors"
            @click="playAgain"
          >
            Сыграть ещё
          </button>
          <RouterLink
            to="/"
            class="px-6 py-2 text-xs font-medium text-emerald-100/90 underline text-center"
          >
            На главную
          </RouterLink>
        </div>
      </div>

      <!-- крупный акцент на режиме в начале боя -->
      <Transition name="fade">
        <div
          v-if="showModeIntro"
          class="absolute inset-0 z-30 flex items-center justify-center px-4 pointer-events-none"
        >
          <div class="max-w-lg w-full rounded-2xl border border-amber-300/80 bg-black/90 px-3.5 py-2.5 shadow-[0_0_26px_rgba(251,191,36,0.45)] flex items-center gap-2">
            <span
              class="inline-flex items-center justify-center rounded-full bg-amber-300 text-black text-[11px] font-semibold px-2.5 py-0.5"
            >
              {{ currentRulesetShortLabel }}
            </span>
            <span class="text-[11px] text-emerald-100/90">
              {{ currentRulesetDescription }}
            </span>
          </div>
        </div>
      </Transition>

    <div class="relative z-10 flex-1 flex flex-col items-center min-h-0 w-full max-w-lg mx-auto gap-1 py-1 animate-page-in">
      <!-- соперник (сверху) -->
      <div class="shrink-0 flex items-center justify-between text-[10px] px-1 transition-all duration-300 w-full max-w-lg mx-auto">
        <span class="font-medium text-red-200">
          {{ playerOpponent?.display_name ?? 'Соперник' }}
        </span>
        <span
          class="text-emerald-300/80 tabular-nums transition-transform duration-200"
          :class="scoreJustUpdated === 'opponent' ? 'animate-score-pulse' : ''"
        >
          {{ score.opponent }} карт
        </span>
        <button
          v-if="!matchId && currentTurnUserId !== meUserId"
          type="button"
          class="text-[10px] text-yellow-300/90 underline"
          @click="skipOpponentTurn"
        >
          Пропустить ход
        </button>
      </div>

      <!-- рука соперника (заглушка — карты скрыты) -->
      <div class="shrink-0 h-12 flex items-center justify-center text-[10px] text-emerald-300/50 border border-dashed border-yellow-300/30 rounded-lg w-full max-w-lg mx-auto">
        Рука соперника
      </div>

      <!-- чей ход -->
      <div class="shrink-0 flex flex-col items-center justify-center text-[11px] mt-1 mb-0.5 w-full max-w-lg mx-auto">
        <span
          class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 border text-[11px] transition-colors"
          :class="isMyTurn
            ? 'border-yellow-300/80 bg-yellow-300/10 text-yellow-100'
            : 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100/90'"
        >
          <span class="w-1.5 h-1.5 rounded-full"
                :class="isMyTurn ? 'bg-yellow-300 animate-pulse' : 'bg-emerald-400'"/>
          <span>
            {{ isMyTurn ? 'Твой ход' : 'Ход соперника' }}
          </span>
        </span>
        <span
          v-if="remainingTurnSeconds !== null"
          class="mt-0.5 text-[10px] text-emerald-200/90 tabular-nums"
          :class="remainingTurnSeconds <= 10 ? 'text-red-300' : 'text-emerald-200/90'"
        >
          {{ Math.floor(remainingTurnSeconds / 60) }}:{{ String(remainingTurnSeconds % 60).padStart(2, '0') }}
        </span>
        <div class="mt-1 flex flex-col items-center gap-1 px-4">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-amber-300/80 bg-amber-500/15 px-3 py-1.5 text-[11px] font-semibold text-amber-100"
          >
            <span class="text-[9px] uppercase tracking-[0.2em] text-amber-200/90">
              Режим
            </span>
            <span>
              {{ currentRulesetShortLabel }}
            </span>
          </span>
          <span class="text-[10px] text-emerald-200/85 text-center">
            {{ currentRulesetDescription }}
          </span>
        </div>
        <Transition name="fade">
          <span
            v-if="timeoutSkipMessage"
            class="mt-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium bg-amber-500/30 text-amber-200 border border-amber-400/50"
          >
            {{ timeoutSkipMessage }}
          </span>
        </Transition>
      </div>

      <!-- поле 3x3 — слоты под карты (больше) -->
      <div
        class="flex-1 flex items-center justify-center min-h-0 py-1 w-full rounded-2xl mx-1 transition-colors duration-500"
        :class="arenaSkinClass"
      >
        <div class="grid grid-cols-3 gap-2 w-full max-w-[380px] mx-auto">
            <button
              v-for="cell in flatBoard"
              :key="`${cell.x}-${cell.y}`"
              type="button"
              class="relative aspect-[3/4] w-full rounded-xl flex items-center justify-center text-xs overflow-hidden"
              :class="[
                cell.occupied
                  ? 'border border-transparent bg-gradient-to-br from-slate-900 to-black transition-all duration-300'
                  : 'border-2 border-dashed border-yellow-300/50 bg-slate-900/60 transition-all duration-200 hover:border-yellow-300/80 hover:scale-[1.02] active:scale-[0.98]',
                isSelectedCell(cell) && 'ring-2 ring-yellow-300 ring-offset-1 ring-offset-slate-950',
                isMyTurn && !cell.occupied && 'animate-slot-pulse',
              ]"
              @click="onCellClick(cell)"
              @dragover.prevent
              @drop="onCellDrop(cell, $event)"
            >
              <!-- элемент клетки -->
              <span
                v-if="cell.element && !cell.occupied"
                class="absolute top-1 left-1 z-20 rounded-md bg-black/70 border border-yellow-300/40 px-1.5 py-0.5 text-[10px]"
                :title="cell.element"
              >
                {{ cell.element === 'fire' ? '🔥' : (cell.element === 'water' ? '💧' : '') }}
              </span>
              <template v-if="cell.occupied">
                <Transition name="card-appear" mode="out-in">
                  <div
                    :key="`${cell.x}-${cell.y}-${cell.card?.id}`"
                    class="absolute inset-0 rounded-xl"
                    :class="[
                      // эффект захвата — для любой перехваченной клетки
                      cell._captured ? captureEffectClass : '',
                    ]"
                  >
                    <img
                      v-if="cell.card?.imageUrl"
                      :src="cell.card.imageUrl"
                      :alt="cell.card?.name"
                      class="absolute inset-0 w-full h-full object-cover"
                    >
                    <!-- overlay скина: лёгкий поверх карты эффект -->
                    <div
                      v-if="cell.card && myCardSkinOverlayClass"
                      class="absolute inset-0 pointer-events-none relative z-10"
                      :class="myCardSkinOverlayClass"
                    />
                    <!-- overlay захвата: чтобы было видно всегда -->
                    <div
                      v-if="cell._captured"
                      class="absolute inset-0 pointer-events-none relative"
                      :class="captureEffectOverlayClass"
                    />
                    <span
                      v-if="cell.card?.element === 'fire' || cell.card?.element === 'water'"
                      class="absolute top-2 right-2 z-30 rounded-md bg-black/70 border border-yellow-300/40 px-2 py-1 text-[14px] leading-none"
                      :title="cell.card.element"
                    >
                      {{ cell.card.element === 'fire' ? '🔥' : '💧' }}
                    </span>
                    <!-- +1 бонус, если элемент карты совпал с элементом клетки -->
                    <span
                      v-if="isElementBoostActive(cell)"
                      class="absolute inset-0 pointer-events-none"
                    >
                      <span
                        class="absolute inset-0"
                        :class="cell.element === 'fire'
                          ? 'bg-[radial-gradient(circle_at_30%_20%,rgba(255,80,80,0.38),transparent_55%)]'
                          : 'bg-[radial-gradient(circle_at_30%_20%,rgba(56,189,248,0.38),transparent_55%)]'"
                      />
                      <span
                        class="absolute inset-0"
                        :class="cell.element === 'fire'
                          ? 'shadow-[inset_0_0_0_2px_rgba(255,120,120,0.55),0_0_18px_rgba(255,80,80,0.35)]'
                          : 'shadow-[inset_0_0_0_2px_rgba(56,189,248,0.55),0_0_18px_rgba(56,189,248,0.35)]'"
                      />
                    </span>
                    <CardPowerDiamond
                      v-if="cell.card"
                      :top="isElementBoostActive(cell) ? (cell.card.top + 1) : cell.card.top"
                      :right="isElementBoostActive(cell) ? (cell.card.right + 1) : cell.card.right"
                      :bottom="isElementBoostActive(cell) ? (cell.card.bottom + 1) : cell.card.bottom"
                      :left="isElementBoostActive(cell) ? (cell.card.left + 1) : cell.card.left"
                      size="md"
                    />
                    <span
                      class="absolute bottom-0 left-0 right-0 py-0.5 px-1 text-[10px] truncate text-center text-white transition-colors duration-500"
                      :class="cell.owner_user_id === meUserId ? 'bg-emerald-500/80' : 'bg-red-500/80'"
                    >
                      {{ cell.card?.name ?? 'Карта' }}
                    </span>
                  </div>
                </Transition>
              </template>
            <span v-else class="text-yellow-300/50 text-xl transition-opacity duration-200">+</span>
          </button>
        </div>
      </div>

      <!-- я (снизу): рука + подписи под картами -->
      <div class="shrink-0 flex items-center justify-between text-[10px] px-1 w-full max-w-lg mx-auto">
        <span class="flex items-center gap-1.5">
          <span
            class="font-medium"
            :class="isMyTurn ? 'text-yellow-200' : 'text-emerald-100/70'"
          >
            {{ playerMe?.display_name ?? 'Ты' }}
          </span>
          <span
            v-if="equippedTitleInGame"
            class="text-[9px] px-1.5 py-0.5 rounded border border-yellow-400/50 bg-yellow-400/15 text-yellow-200"
          >
            {{ equippedTitleInGame }}
          </span>
        </span>
        <span
          class="text-emerald-300/80 tabular-nums transition-transform duration-200"
          :class="scoreJustUpdated === 'me' ? 'animate-score-pulse' : ''"
        >
          {{ score.me }} карт
        </span>
      </div>
      <div class="shrink-0 relative w-full max-w-lg mx-auto">
        <TransitionGroup
          name="hand-card"
          tag="div"
          class="grid grid-cols-5 gap-2 min-h-[120px] w-full"
        >
          <button
            v-for="(card, handIndex) in handCards"
            :key="`hand-${handIndex}`"
            type="button"
            class="flex flex-col items-center transition-transform duration-200"
            :class="[
              selectedHandIndex === handIndex && 'ring-2 ring-yellow-300 rounded-xl',
              isMyTurn && 'cursor-pointer hover:scale-[1.02] active:scale-[0.98]',
            ]"
            @click="onCardClick(card, handIndex)"
            draggable="true"
            @dragstart="onCardDragStart(card, handIndex, $event)"
            @dragend="onCardDragEnd"
          >
            <div
              class="hand-card-visual relative aspect-[3/4] w-full rounded-xl border border-transparent overflow-hidden transition-all duration-200"
              :class="[
                selectedHandIndex === handIndex
                  ? 'scale-105 shadow-[0_0_20px_rgba(250,204,21,0.35)]'
                  : 'hover:shadow-[0_0_12px_rgba(250,204,21,0.18)]',
                draggingHandIndex === handIndex && 'opacity-0',
              ]"
            >
              <span
                v-if="card.element === 'fire' || card.element === 'water'"
                class="absolute top-2 right-2 z-30 rounded-md bg-black/70 border border-yellow-300/40 px-2 py-1 text-[14px] leading-none"
                :title="card.element"
              >
                {{ card.element === 'fire' ? '🔥' : '💧' }}
              </span>
              <img
                v-if="card.imageUrl"
                :src="card.imageUrl"
                :alt="card.name"
                class="absolute inset-0 w-full h-full object-cover"
              >
              <!-- скин на картах в руке (вся рука — моя) -->
              <div
                v-if="myCardSkinOverlayClass"
                class="absolute inset-0 pointer-events-none relative z-10"
                :class="myCardSkinOverlayClass"
              />
              <CardPowerDiamond
                :top="card.top"
                :right="card.right"
                :bottom="card.bottom"
                :left="card.left"
                size="md"
              />
            </div>
            <p class="mt-1 text-[10px] font-medium text-emerald-100 truncate w-full text-center transition-colors duration-200">
              {{ card.name }}
            </p>
          </button>
        </TransitionGroup>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import CardPowerDiamond from '@/components/CardPowerDiamond.vue'
import { useCosmeticsStore } from '@/stores/cosmeticsStore'
import { API_BASE_URL, getAccessToken } from '@/api/http'
import { getCurrentUserProfileCached, getCurrentUserActiveDeckCached, getCurrentUserCardsCached } from '@/api/users'
import { startMatchSearch, getMatchSearchStatus } from '@/api/matchmaking'
import { fetchActiveMatch, fetchMatchState, makeMove } from '@/api/matches'
import { showToast } from '@/utils/toast'
import { useTutorialManager } from '@/tutorial/TutorialManager.js'

const tutorial = useTutorialManager()
const DEV_NO_MATCHMAKING = import.meta.env.VITE_DEV_NO_MATCHMAKING === 'true'
const MATCH_SESSION_KEY = 'tt_current_match_id'
const TURN_DURATION_SECONDS = 60
const MATCHMAKING_FALLBACK_POLL_DELAY_MS = 1500
const GAMESTATE_FALLBACK_POLL_MS = 700
const WS_RECONNECT_DELAY_MS = 700
const WS_BASE_URL = import.meta.env.VITE_WS_BASE_URL ?? null

const loading = ref(true)
const router = useRouter()
const {
  equipped: equippedCosmetics,
  getArenaSkinClasses,
  getCardSkinClasses,
  getCaptureEffectClass,
  getTitleText,
} = useCosmeticsStore()
const searchError = ref(null)
let pollInterval = null
let gamePollInterval = null
let ws = null
let wsReconnectTimer = null
let wsInitialStateTimer = null
const status = ref('search') // search | playing | finished
const matchId = ref(null)

const meUserId = ref(null)
const playerMe = ref(null)
const playerOpponent = ref(null)

const gameBoard = ref(null)
const currentTurnUserId = ref(null)

const handCards = ref([])
const invIndex = ref(null)
const initialDeckCardsRef = ref([])
const selectedCardId = ref(null)
const selectedHandIndex = ref(null)
const selectedCell = ref(null)

const score = ref({ me: 0, opponent: 0 })
const scoreJustUpdated = ref(null)
const winnerUserId = ref(null)
const showEndOverlay = ref(false)
const captureAnimationQueue = ref([])
const isCapturing = ref(false)
const remainingTurnSeconds = ref(null)
let turnTimerInterval = null
let turnEndsAtMs = null
const timeoutSkipMessage = ref(null)
let timeoutSkipHideTimer = null
const currentRuleset = ref('BASIC')
const showModeIntro = ref(false)
const hasShownModeIntro = ref(false)
const draggingCard = ref(null)
const draggingHandIndex = ref(null)

function isElementBoostActive(cell) {
  const ce = cell?.element ?? null
  const ke = cell?.card?.element ?? null
  return !!(ce && ke && ce === ke)
}

const PENDING_REWARDS_TOASTS_KEY = 'tt_pending_rewards_toasts'

function enqueueLobbyToasts(toasts) {
  if (!Array.isArray(toasts) || toasts.length === 0) return
  try {
    // Перезаписываем (а не накапливаем), чтобы не было повторов
    // при повторных событиях/переподключениях WS.
    const uniq = Array.from(new Set(toasts.map((t) => String(t)).filter(Boolean)))
    window.sessionStorage.setItem(PENDING_REWARDS_TOASTS_KEY, JSON.stringify(uniq))
  } catch {
    // если storage недоступен — показываем как раньше
    toasts.forEach((t) => showToast(t))
  }
}

function stopMatchmakingPolling() {
  if (pollInterval) {
    clearTimeout(pollInterval)
    pollInterval = null
  }
}

const isMyTurn = computed(() => status.value === 'playing' && currentTurnUserId.value === meUserId.value)

const currentRulesetShortLabel = computed(() => {
  if (currentRuleset.value === 'COMBO') return 'Комбо'
  if (currentRuleset.value === 'REVERSE') return 'Реверс'
  if (String(currentRuleset.value || '').toUpperCase().includes('ELEMENT')) return 'Элементали'
  return 'Базовый'
})

const currentRulesetDescription = computed(() => {
  if (currentRuleset.value === 'COMBO') {
    return 'Комбо — только что захваченная карта может захватить следующую.'
  }
  if (currentRuleset.value === 'REVERSE') {
    return 'Реверс — побеждают меньшие значения по сторонам.'
  }
  if (String(currentRuleset.value || '').toUpperCase().includes('ELEMENT')) {
    return 'Элементали — карта получает +1 ко всем сторонам, если её элемент совпал с элементом клетки.'
  }
  return 'Базовый — обычные правила сравнения значений.'
})

const statusLabel = computed(() => {
  if (status.value === 'search') return 'Ищем соперника'
  if (status.value === 'playing') return 'Матч начался'
  if (status.value === 'finished') return 'Матч завершён'
  return ''
})

const subStatusLabel = computed(() => {
  if (status.value === 'search') return 'Подбираем соперника по рейтингу...'
  if (status.value === 'playing') {
    if (!currentTurnUserId.value) return 'Ожидаем ход...'
    return currentTurnUserId.value === meUserId.value ? 'Твой ход' : 'Ход соперника'
  }
  if (status.value === 'finished') return 'Результат матча зафиксирован.'
  return ''
})

// Короткий акцент в начале боя: один раз, когда матч только начался
watch(
  () => status.value,
  (val, prev) => {
    if (val === 'playing' && prev === 'search' && !hasShownModeIntro.value) {
      showModeIntro.value = true
      hasShownModeIntro.value = true
      setTimeout(() => {
        showModeIntro.value = false
      }, 4000)
    }
  },
)

const equippedTitleInGame = computed(() => {
  const id = equippedCosmetics.value?.title
  return id ? getTitleText(id) : null
})

const arenaSkinClass = computed(() => {
  const id = equippedCosmetics.value?.arena_skin
  return id ? getArenaSkinClasses(id) : 'bg-transparent'
})

const cardSkinClass = computed(() => {
  const id = equippedCosmetics.value?.card_skin
  return id ? getCardSkinClasses(id) : ''
})

function skinKindFromId(id) {
  const s = String(id ?? '').toLowerCase()
  if (s.includes('carbon') || s.includes('карбон')) return 'carbon'
  if (s.includes('holo') || s.includes('голограм')) return 'holo'
  if (s.includes('gold') || s.includes('золот')) return 'gold'
  if (s.includes('ice') || s.includes('frost') || s.includes('лед') || s.includes('лёд')) return 'ice'
  if (s.includes('fire') || s.includes('flame') || s.includes('огон') || s.includes('плам')) return 'fire'
  return 'other'
}

const myCardSkinKind = computed(() => skinKindFromId(equippedCosmetics.value?.card_skin))

const myCardSkinEffectClass = computed(() => {
  const k = myCardSkinKind.value
  if (k === 'fire') return 'card-skin-neon-fire'
  if (k === 'ice') return 'card-skin-neon-ice'
  if (k === 'gold') return 'card-skin-neon-gold'
  if (equippedCosmetics.value?.card_skin) return 'card-skin-neon-other'
  return ''
})

const myCardSkinOverlayClass = computed(() => {
  const k = myCardSkinKind.value
  if (k === 'carbon') return 'card-overlay-carbon'
  if (k === 'holo') return 'card-overlay-holo'
  if (k === 'fire') return 'card-overlay-fire'
  if (k === 'ice') return 'card-overlay-ice'
  if (k === 'gold') return 'card-overlay-gold'
  if (equippedCosmetics.value?.card_skin) return 'card-overlay-other'
  return ''
})

const captureEffectClass = computed(() => {
  const id = equippedCosmetics.value?.capture_effect
  if (!id) return ''
  return getCaptureEffectClass(id)
})

const captureEffectOverlayClass = computed(() => {
  const raw = equippedCosmetics.value?.capture_effect
  if (!raw) return ''
  const id = String(raw).toLowerCase()
  if (id.includes('spark') || id.includes('искр')) return 'capture-overlay-spark'
  if (id.includes('flash') || id.includes('вспыш')) return 'capture-overlay-flash'
  // третий эффект и все остальные — мягкий пульс
  return 'capture-overlay-pulse'
})

const flatBoard = computed(() => {
  if (!gameBoard.value?.cells) return []
  const rows = gameBoard.value.cells
  return rows.flatMap((row, x) =>
    row.map((cell, y) => ({
      ...cell,
      x,
      y,
    })),
  )
})

function isSelectedCell(cell) {
  return selectedCell.value && selectedCell.value.x === cell.x && selectedCell.value.y === cell.y
}

function isInstanceCardId(value) {
  if (typeof value !== 'string') return false
  const parts = value.split('::', 2)
  if (parts.length !== 2) return false
  const pos = Number(parts[1])
  return parts[0].length > 0 && Number.isInteger(pos) && pos >= 0
}

function resolvePlayableCardId(card, handIndex) {
  const raw = card?.id
  if (isInstanceCardId(raw)) return raw
  const baseId = card?.baseId ?? card?.id ?? card?.card_id
  if (!baseId || handIndex == null || handIndex < 0) return null
  return `${baseId}::${handIndex}`
}

function stopWsInitialStateFallbackTimer() {
  if (wsInitialStateTimer) {
    clearTimeout(wsInitialStateTimer)
    wsInitialStateTimer = null
  }
}

function onCardClick(card, handIndex) {
  if (status.value !== 'playing') return
  if (currentTurnUserId.value !== meUserId.value) return
  selectedCardId.value = card.id
  selectedHandIndex.value = handIndex
  tutorial.trigger('battle_place_card') // подсказка «теперь нажми на клетку» — до действия
  tryMakeMove()
}

function onCellClick(cell) {
  if (status.value !== 'playing') return
  if (currentTurnUserId.value !== meUserId.value) return
  if (cell.occupied) return
  selectedCell.value = cell
  tryMakeMove()
}

function onCardDragStart(card, handIndex, event) {
  if (status.value !== 'playing') return
  if (currentTurnUserId.value !== meUserId.value) return
  if (!card) return
  draggingCard.value = card
  draggingHandIndex.value = handIndex
  selectedCardId.value = card.id
  selectedHandIndex.value = handIndex
  try {
    if (event?.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', String(card.id ?? 'card'))
      // используем саму карту как drag-image, чтобы тащился полный визуал
      const el = event.currentTarget?.querySelector?.('.hand-card-visual')
      if (el) {
        const rect = el.getBoundingClientRect()
        event.dataTransfer.setDragImage(el, rect.width / 2, rect.height / 2)
      }
    }
  } catch {
    // ignore
  }
}

function onCardDragEnd() {
  draggingCard.value = null
  draggingHandIndex.value = null
}

function onCellDrop(cell, event) {
  if (status.value !== 'playing') return
  if (currentTurnUserId.value !== meUserId.value) return
  if (!draggingCard.value) return
  if (cell.occupied) return
  event?.preventDefault?.()
  selectedCell.value = cell
  tryMakeMove()
}

async function tryMakeMove() {
  if (!selectedCardId.value || !selectedCell.value) return

  if (matchId.value) {
    const idx = selectedHandIndex.value
    if (idx == null || idx < 0 || idx >= handCards.value.length) return
    const card = handCards.value[idx]
    if (!card) return
    const x = selectedCell.value.x
    const y = selectedCell.value.y
    try {
      const data = await makeMove(matchId.value, {
        match_id: matchId.value,
        player_id: meUserId.value,
        card_id: card.id,
        position_x: Number(x),
        position_y: Number(y),
      })
      const gs = data?.game_state ?? data?.state ?? data
      if (gs) applyGameState(gs)
      triggerScorePulse('me')
      selectedCardId.value = null
      selectedHandIndex.value = null
      selectedCell.value = null
    } catch (e) {
      console.error('Не удалось сделать ход', e)
    }
    return
  }

  // Локальный режим: симулируем ход без API — убираем одну карту по индексу (поддержка дублей)
  const idx = selectedHandIndex.value
  if (idx == null || idx < 0 || idx >= handCards.value.length || !gameBoard.value?.cells) return
  const card = handCards.value[idx]
  if (!card) return

  const { x, y } = selectedCell.value
  const cells = gameBoard.value.cells.map((r) => [...r])
  cells[x][y] = {
    occupied: true,
    owner_user_id: meUserId.value,
    card: { id: card.id, name: card.name, imageUrl: card.imageUrl },
  }

  handCards.value = handCards.value.filter((_, i) => i !== idx)

  const opponentId = playerOpponent.value?.user_id ?? 'opponent-local'
  const nextTurn = currentTurnUserId.value === meUserId.value ? opponentId : meUserId.value
  const s = score.value
  applyGameState({
    board: { cells },
    players: [playerMe.value, playerOpponent.value].filter(Boolean),
    current_turn_user_id: nextTurn,
    score: { by_user: { [meUserId.value]: s.me, [opponentId]: s.opponent } },
    is_finished: false,
  })
  triggerScorePulse('me')
  selectedCardId.value = null
  selectedHandIndex.value = null
  selectedCell.value = null
}

function triggerScorePulse(which) {
  scoreJustUpdated.value = which
  setTimeout(() => { scoreJustUpdated.value = null }, 600)
}

function resetTurnTimer() {
  if (turnTimerInterval) {
    clearInterval(turnTimerInterval)
    turnTimerInterval = null
  }
  turnEndsAtMs = null
  remainingTurnSeconds.value = null
}

function startTurnTimerFromState(gameState) {
  resetTurnTimer()
  if (!matchId.value || !gameState || gameState.is_finished) return

  const limit = typeof gameState.time_limit_seconds === 'number'
    ? gameState.time_limit_seconds
    : TURN_DURATION_SECONDS

  let remaining = null

  if (typeof gameState.remaining_seconds === 'number') {
    remaining = gameState.remaining_seconds
  } else if (gameState.ends_at && gameState.server_time) {
    const ends = new Date(gameState.ends_at).getTime()
    const serverNow = new Date(gameState.server_time).getTime()
    if (!Number.isNaN(ends) && !Number.isNaN(serverNow)) {
      remaining = Math.max(0, Math.round((ends - serverNow) / 1000))
    }
  }

  if (remaining == null || Number.isNaN(remaining)) {
    remainingTurnSeconds.value = null
    return
  }

  remaining = Math.max(0, Math.min(remaining, limit))
  remainingTurnSeconds.value = remaining

  // если уже 0 — просто показываем 0 и ждём события с бэка (timeout / ход бота)
  if (remaining === 0) {
    return
  }

  // локальный дедлайн на основе реального времени — меньше дрифта
  const nowMs = Date.now()
  turnEndsAtMs = nowMs + remaining * 1000

  turnTimerInterval = setInterval(() => {
    if (turnEndsAtMs == null) return
    const diff = Math.round((turnEndsAtMs - Date.now()) / 1000)
    const next = Math.max(0, diff)
    remainingTurnSeconds.value = next
    if (next <= 0) {
      clearInterval(turnTimerInterval)
      turnTimerInterval = null
      turnEndsAtMs = null
    }
  }, 1000)
}

async function onTurnTimeout() {
  // больше не инициируем никаких действий с фронта —
  // все автоходы и переходы хода полностью обрабатываются на бэке
}

async function runCaptureAnimationSequence(cells) {
  // если уже идёт анимация, добавляем в очередь
  captureAnimationQueue.value.push(...cells)
  if (isCapturing.value) return

  isCapturing.value = true
  while (captureAnimationQueue.value.length > 0) {
    const step = captureAnimationQueue.value.shift()
    if (!step || !gameBoard.value?.cells) continue

    const { position_x: x, position_y: y } = step
    const cells2 = gameBoard.value.cells.map((r) => r.map((c) => ({ ...c, _captured: false })))
    if (cells2[x] && cells2[x][y]) {
      cells2[x][y]._captured = true
      gameBoard.value = { ...gameBoard.value, cells: cells2 }
      // небольшая пауза, чтобы игрок увидел, какую карту перевернули
      await new Promise((resolve) => setTimeout(resolve, 1200))
    }
  }
  // очистить флаги
  if (gameBoard.value?.cells) {
    const cleared = gameBoard.value.cells.map((r) => r.map((c) => ({ ...c, _captured: false })))
    gameBoard.value = { ...gameBoard.value, cells: cleared }
  }
  isCapturing.value = false
}

function normalizeCellCard(card) {
  if (!card) return null
  const idx = invIndex.value
  const cardId = card.id ?? card.card_id ?? card.card?.id
  const fromInventory = idx && cardId ? idx.get(cardId) : null
  const imageUrl =
    card.image_url
    ?? card.imageUrl
    ?? fromInventory?.imageUrl
    ?? (cardId
      ? `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(cardId)}&radius=24`
      : undefined)

  return {
    ...(fromInventory ?? {}),
    ...card,
    imageUrl,
  }
}

// Рука: hand_card_ids с бэка в формате instance id (card_id::position). Отображаем по base id, в клике — instance id.
function resolveHandFromGameState(gameState) {
  const me = (gameState.players ?? []).find((p) => p?.user_id === meUserId.value)
  const raw = me?.hand_card_ids ?? me?.handCardIds ?? []
  const idx = invIndex.value
  if (!idx) return []

  const ids = Array.isArray(raw) ? raw : []
  return ids
    .map((instanceId) => {
      const baseId = String(instanceId).split('::', 1)[0]
      const baseCard = idx.get(baseId)
      if (!baseCard) return null
      return {
        ...baseCard,
        id: instanceId,
        baseId,
      }
    })
    .filter(Boolean)
}

function applyGameState(gameState) {
  if (!gameState) return
  const prevBoard = gameBoard.value
  const board = gameState.board
  let captured = Array.isArray(gameState.captured_cells) ? gameState.captured_cells : []
  // Если бэк не прислал captured_cells, пытаемся сами вычислить клетки,
  // у которых сменился владелец — под них покажем эффект захвата.
  if ((!captured || captured.length === 0) && prevBoard?.cells && board?.cells) {
    const tmp = []
    const rows = board.cells
    for (let x = 0; x < rows.length; x++) {
      const row = rows[x] || []
      const prevRow = prevBoard.cells[x] || []
      for (let y = 0; y < row.length; y++) {
        const cell = row[y]
        const prevCell = prevRow[y]
        if (!cell || !prevCell) continue
        // считаем перехватом:
        // 1) любую смену владельца с непустого на другого
        // 2) или смену карты в уже занятой клетке (фронтовый эвристический fallback после редизайна)
        const prevOwner = prevCell.owner_user_id
        const nextOwner = cell.owner_user_id
        const cardChanged =
          (prevCell.card && cell.card && prevCell.card.id !== cell.card.id)
          || (!!prevCell.card && !cell.card)
          || (!prevCell.card && !!cell.card)

        if ((prevOwner && nextOwner && prevOwner !== nextOwner) || cardChanged) {
          tmp.push({ position_x: x, position_y: y })
        }
      }
    }
    captured = tmp
  }
  if (board?.cells) {
    const cells = board.cells.map((row, x) =>
      row.map((cell, y) => {
        const isCaptured = captured.some((c) => c.position_x === x && c.position_y === y)
        return {
          ...cell,
          card: cell.card ? normalizeCellCard(cell.card) : null,
          _captured: isCaptured,
        }
      }),
    )
    gameBoard.value = { ...board, cells }
  } else {
    gameBoard.value = board
  }
  const prevTurn = currentTurnUserId.value
  currentTurnUserId.value =
    gameState.current_turn_user_id ??
    gameState.current_turn ??
    gameState.turn_user_id ??
    gameState.active_player_id ??
    gameState.next_turn_user_id

  // режим игры (модификаторы правил)
  currentRuleset.value =
    gameState.ruleset ??
    gameState.rules ??
    gameState.mode_ruleset ??
    currentRuleset.value ??
    'BASIC'

  const [p1, p2] = gameState.players ?? []
  if (p1?.user_id === meUserId.value) {
    playerMe.value = p1
    playerOpponent.value = p2
  } else {
    playerMe.value = p2
    playerOpponent.value = p1
  }

  // Рука: с бэка пришло 0 слотов — подставляем из колоды; иначе берём руку из state
  if (matchId.value) {
    const fromState = resolveHandFromGameState(gameState)
    const deckCardsArray = initialDeckCardsRef.value
    const hasEnoughDeck = deckCardsArray.length >= 5
    const boardEmpty =
      !board?.cells ||
      board.cells.every((row) => row.every((cell) => !cell.occupied))
    // 0 слотов с бэка при полной колоде — всегда подставляем из колоды; иначе только при пустой доске
    const useDeckFallback =
      hasEnoughDeck &&
      (fromState.length === 0 || (fromState.length < 5 && boardEmpty))

    if (useDeckFallback) {
      const idx = invIndex.value
      handCards.value = deckCardsArray
        .slice(0, 5)
        .map((c) => {
          const id = c?.id ?? c?.card_id
          if (!id) return null
          const fromIdx = idx?.get(id)
          const imageUrl =
            c?.image_url
            ?? fromIdx?.imageUrl
            ?? `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(id)}&radius=24`
          return {
            id,
            name: c?.name ?? fromIdx?.name ?? 'Карта',
            top: c?.top ?? fromIdx?.top ?? 0,
            right: c?.right ?? fromIdx?.right ?? 0,
            bottom: c?.bottom ?? fromIdx?.bottom ?? 0,
            left: c?.left ?? fromIdx?.left ?? 0,
            imageUrl,
          }
        })
        .filter(Boolean)
    } else if (fromState.length > 0) {
      handCards.value = fromState
    } else if (fromState.length === 0 && !useDeckFallback) {
      handCards.value = []
    }
  }

  // счёт: by_user или player1/player2
  const sc = gameState.score
  if (sc) {
    if (sc.by_user) {
      score.value = {
        me: sc.by_user[meUserId.value] ?? 0,
        opponent: playerOpponent.value ? sc.by_user[playerOpponent.value.user_id] ?? 0 : 0,
      }
    } else if (typeof sc.player1 === 'number' && typeof sc.player2 === 'number') {
      const firstId = (gameState.players ?? [])[0]?.user_id
      const amFirst = firstId === meUserId.value
      score.value = {
        me: amFirst ? sc.player1 : sc.player2,
        opponent: amFirst ? sc.player2 : sc.player1,
      }
    }
  }

  if (gameState.is_finished) {
    status.value = 'finished'
    winnerUserId.value = gameState.winner_user_id ?? null
    stopGamePolling()
    showEndOverlay.value = false
    setTimeout(() => {
      showEndOverlay.value = true
    }, 1500)
  } else {
    status.value = 'playing'
    winnerUserId.value = null
    showEndOverlay.value = false
    if (matchId.value) startGamePolling()
  }

  if (captured.length > 0) {
    runCaptureAnimationSequence(captured)
  }

  if (!gameState.is_finished && matchId.value) {
    startTurnTimerFromState(gameState)
  }
  if (gameState.is_finished) {
    resetTurnTimer()
    try {
      window.sessionStorage.removeItem(MATCH_SESSION_KEY)
    } catch {
      // ignore
    }
  }
}

const matchWinnerLabel = computed(() => {
  if (!winnerUserId.value) return 'Матч завершён'
  if (winnerUserId.value === meUserId.value) return 'Победа!'
  return 'Поражение'
})

async function pollMatchmaking() {
  if (status.value !== 'search') return
  try {
    searchError.value = null
    const st = await getMatchSearchStatus()
    const id = st?.match_id ?? st?.matchId ?? st?.match?.id
    if (id) {
      matchId.value = id
      connectWebSocket(id)
    } else {
      const ms = st?.poll_after_ms ?? (st?.estimated_wait_seconds ?? 2) * 1000
      pollInterval = setTimeout(() => {
        pollInterval = null
        if (status.value === 'search' && !matchId.value) {
          pollMatchmaking()
        }
      }, Math.min(ms, 3000))
    }
  } catch (e) {
    console.error('Ошибка поиска матча', e)
    searchError.value = e?.message ?? 'Ошибка поиска'
  }
}

function retrySearch() {
  searchError.value = null
  status.value = 'search'
  startSearch()
}

async function cancelSearch() {
  // По сваггеру при выходе со страницы просто выходим с фронта,
  // бэк сам сбросит поиск / матч по таймауту.
  if (pollInterval) {
    clearTimeout(pollInterval)
    pollInterval = null
  }
  resetMatchState()
  status.value = 'search'
  router.push({ name: 'home' })
}

async function startSearch() {
  try {
    await startMatchSearch('casual', deckIdRef.value)
    connectWebSocket(null)
    pollMatchmaking()
  } catch (e) {
    console.error('Не удалось запустить поиск', e)
    searchError.value = e?.message ?? 'Не удалось найти соперника'
  }
}

async function tryRestoreMatchFromSession() {
  let storedMatchId = null
  try {
    storedMatchId = window.sessionStorage.getItem(MATCH_SESSION_KEY)
  } catch {
    storedMatchId = null
  }

  if (!storedMatchId) return false

  try {
    const data = await fetchMatchState(storedMatchId)
    const gs = data?.game_state ?? data
    if (!gs || typeof gs !== 'object') {
      throw new Error('empty game state')
    }

    matchId.value = storedMatchId
    applyGameState(gs)
    connectWebSocket(storedMatchId)
    return true
  } catch (e) {
    console.warn('[Матч] не удалось восстановить сессию по match_id:', storedMatchId, e)
    try {
      window.sessionStorage.removeItem(MATCH_SESSION_KEY)
    } catch {
      // ignore
    }
    return false
  }
}

async function tryRestoreMatchFromBackend() {
  try {
    const active = await fetchActiveMatch()
    const activeMatchId = active?.match_id
    if (!activeMatchId) return false

    const data = await fetchMatchState(activeMatchId)
    const gs = data?.game_state ?? data
    if (!gs || typeof gs !== 'object') return false

    matchId.value = activeMatchId
    applyGameState(gs)
    connectWebSocket(activeMatchId)
    return true
  } catch {
    return false
  }
}

const deckIdRef = ref(null)

function buildWsUrl(mid) {
  const basePath = API_BASE_URL.replace(/https?:\/\/[^/]+/i, '').replace(/\/$/, '') || ''
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const host = window.location.host
  let url = `${protocol}//${host}${basePath}/ws?role=player`
  if (mid) {
    url += `&match_id=${encodeURIComponent(mid)}`
  }
  return url
}

function connectWebSocket(mid = null) {
  const effectiveMatchId = mid ?? matchId.value
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer)
    wsReconnectTimer = null
  }
  try {
    if (ws) {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CLOSING) {
        ws.close()
      }
      ws = null
    }
    const token = getAccessToken()
    const url = buildWsUrl(effectiveMatchId) + (token ? `&token=${encodeURIComponent(token)}` : '')
    ws = new WebSocket(url)

    if (effectiveMatchId) {
      fetchMatchState(effectiveMatchId)
        .then((data) => {
          const gs = data?.game_state ?? data
          if (gs) applyGameState(gs)
        })
        .catch(() => {})
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        const eventName = msg?.event ?? msg?.type
        const payload = msg?.payload ?? msg
        if (eventName === 'pong') return

        if (eventName === 'matchmaking.matched') {
          const id = payload?.match_id ?? msg?.match_id
          if (id) {
            stopMatchmakingPolling()
            matchId.value = id
            connectWebSocket(id)
            fetchMatchState(id)
              .then((data) => {
                const gs = data?.game_state ?? data
                if (gs) applyGameState(gs)
              })
              .catch(() => {})
          }
          return
        }

        if (typeof eventName === 'string' && eventName.startsWith('error.')) {
          searchError.value = payload?.message ?? msg?.message ?? 'Ошибка канала'
          if (payload?.reset_match) {
            resetMatchState()
            status.value = 'search'
          }
          return
        }

        const gs = payload?.game_state ?? payload?.state ?? msg?.game_state ?? msg?.state ?? (payload?.board && payload?.players ? payload : null)
        if (gs) applyGameState(gs)

        if (eventName === 'game.finished') {
          status.value = 'finished'
          const results =
            payload?.result_by_user ??
            msg?.result_by_user ??
            null
          if (results && meUserId.value) {
            const self = results[meUserId.value]
            const total = typeof self?.shards_total === 'number' ? self.shards_total : null
            const milestone = typeof self?.milestone_shards === 'number' ? self.milestone_shards : 0
            const baseShards = self?.shards_earned
            const seasonXp = self?.season_xp_earned ?? self?.season_xp ?? self?.xp_earned ?? self?.xp
            const trophiesDelta = self?.trophies_delta ?? self?.trophiesDelta
            // Показываем попапы по очереди: сначала MMR, потом осколки и XP (чтобы не перекрывались)
            const toastsToShow = []
            if (typeof trophiesDelta === 'number' && trophiesDelta !== 0) {
              const sign = trophiesDelta > 0 ? '+' : ''
              toastsToShow.push(`Трофеи (MMR): ${sign}${trophiesDelta}`)
            }
            const shardsXpParts = []
            if (typeof baseShards === 'number' && (baseShards !== 0 || milestone > 0)) {
              if (milestone > 0) {
                const basePart = baseShards - milestone
                if (basePart > 0) shardsXpParts.push(`За матч: +${basePart} ⬡`)
                shardsXpParts.push(`За ранг: +${milestone} ⬡`)
                if (total != null) shardsXpParts.push(`(всего ${total} ⬡)`)
              } else {
                const sign = baseShards > 0 ? '+' : ''
                shardsXpParts.push(`Осколки: ${sign}${baseShards} ⬡`)
                if (total != null) shardsXpParts.push(`(всего ${total} ⬡)`)
              }
            }
            if (seasonXp != null && seasonXp !== 0) {
              const sign = seasonXp > 0 ? '+' : ''
              shardsXpParts.push(`Сезон: ${sign}${seasonXp} XP`)
            }
            if (shardsXpParts.length) toastsToShow.push(shardsXpParts.join('. '))
            // ВАЖНО: награды показываем только в лобби (Home), а не поверх финала матча.
            enqueueLobbyToasts(toastsToShow)
          }
        }

        const skippedUserId = payload?.skipped_user_id ?? msg?.skipped_user_id ?? payload?.timeout_skip_user_id
        const isTimeout = payload?.reason === 'timeout' || msg?.reason === 'timeout' || payload?.timeout_skip === true
        if (isTimeout && skippedUserId) {
          if (timeoutSkipHideTimer) clearTimeout(timeoutSkipHideTimer)
          timeoutSkipMessage.value =
            skippedUserId === meUserId.value ? 'Ты пропустил ход (время)' : 'Соперник пропустил ход (время)'
          timeoutSkipHideTimer = setTimeout(() => {
            timeoutSkipMessage.value = null
            timeoutSkipHideTimer = null
          }, 4000)
        }
      } catch {
        // не JSON — игнорируем
      }
    }
    ws.onclose = () => {
      ws = null
      if (matchId.value && status.value === 'playing') {
        wsReconnectTimer = setTimeout(() => {
          wsReconnectTimer = null
          connectWebSocket(matchId.value)
          fetchMatchState(matchId.value)
            .then((data) => {
              const gs = data?.game_state ?? data
              if (gs) applyGameState(gs)
            })
            .catch(() => {})
        }, 2000)
      }
    }
    ws.onerror = () => {}
  } catch (e) {
    console.error('WebSocket:', e?.message ?? e)
  }
}

function startGamePolling() {
  if (gamePollInterval) return
  const poll = async () => {
    if (!matchId.value || status.value !== 'playing') {
      stopGamePolling()
      return
    }
    try {
      const data = await fetchMatchState(matchId.value)
      const gs = data?.game_state ?? data
      if (gs) applyGameState(gs)
    } catch {
      // ignore
    }
    gamePollInterval = setTimeout(poll, 1000)
  }
  gamePollInterval = setTimeout(poll, 1000)
}

function stopGamePolling() {
  if (gamePollInterval) {
    clearTimeout(gamePollInterval)
    gamePollInterval = null
  }
}

function skipOpponentTurn() {
  if (matchId.value) return
  const opponentId = playerOpponent.value?.user_id ?? 'opponent-local'
  applyGameState({
    board: gameBoard.value ?? { cells: [] },
    players: [playerMe.value, playerOpponent.value].filter(Boolean),
    current_turn_user_id: meUserId.value,
    score: { by_user: { [meUserId.value]: score.value.me, [opponentId]: score.value.opponent } },
    is_finished: false,
  })
  triggerScorePulse('opponent')
}

function buildMockGameState(profile, hand) {
  const uid = profile.user.id
  const opponentId = 'opponent-local'
  const emptyCell = () => ({
    occupied: false,
    owner_user_id: null,
    card: null,
  })
  return {
    board: {
      cells: [
        [emptyCell(), emptyCell(), emptyCell()],
        [emptyCell(), emptyCell(), emptyCell()],
        [emptyCell(), emptyCell(), emptyCell()],
      ],
    },
    players: [
      { user_id: uid, display_name: profile.user.display_name ?? 'Ты' },
      { user_id: opponentId, display_name: 'Соперник (локальный)' },
    ],
    current_turn_user_id: uid,
    score: { by_user: { [uid]: 0, [opponentId]: 0 } },
    is_finished: false,
  }
}

onMounted(async () => {
  try {
    const profile = await getCurrentUserProfileCached()
    meUserId.value = profile.user.id
    const [deck, inventory] = await Promise.all([
      getCurrentUserActiveDeckCached(),
      getCurrentUserCardsCached(),
    ])
    deckIdRef.value = deck?.id
    initialDeckCardsRef.value = deck?.cards ?? deck?.deck?.cards ?? []

    const idx = new Map(
      (inventory.items ?? [])
        .map((pc) => {
          const base = pc.card ?? pc
          const id = base?.id ?? pc?.id
          if (!id) return null
          const imageUrl =
            base?.image_url
            ?? base?.imageUrl
            ?? `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(id)}&radius=24`
          return [
            id,
            {
              id,
              name: base?.name ?? pc?.name ?? 'Карта',
              top: pc?.top ?? base?.top ?? 0,
              right: pc?.right ?? base?.right ?? 0,
              bottom: pc?.bottom ?? base?.bottom ?? 0,
              left: pc?.left ?? base?.left ?? 0,
              element: base?.element ?? pc?.element ?? null,
              imageUrl,
            },
          ]
        })
        .filter(Boolean),
    )
    invIndex.value = idx

    if (DEV_NO_MATCHMAKING) {
      // Рука = 5 слотов по порядку из deck.cards. Различаем по позиции (индекс), не по id — у копий id одинаковый.
      const deckCardsArray = deck?.cards ?? deck?.deck?.cards ?? []
      handCards.value = deckCardsArray.map((c) => {
        const id = c?.id ?? c?.card_id
        if (!id) return null
        const fromIdx = idx.get(id)
        const imageUrl =
          c?.image_url
          ?? fromIdx?.imageUrl
          ?? `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(id)}&radius=24`
        return {
          id,
          name: c?.name ?? fromIdx?.name ?? 'Карта',
          top: c?.top ?? fromIdx?.top ?? 0,
          right: c?.right ?? fromIdx?.right ?? 0,
          bottom: c?.bottom ?? fromIdx?.bottom ?? 0,
          left: c?.left ?? fromIdx?.left ?? 0,
          element: c?.element ?? fromIdx?.element ?? null,
          imageUrl,
        }
      }).filter(Boolean)
      const mockState = buildMockGameState(profile, handCards.value)
      applyGameState(mockState)
    } else {
      const restoredFromSession = await tryRestoreMatchFromSession()
      const restoredFromBackend = restoredFromSession ? false : await tryRestoreMatchFromBackend()
      if (!restoredFromSession && !restoredFromBackend) {
        status.value = 'search'
        await startSearch()
      }
    }
  } catch (e) {
    console.error('Не удалось запустить игру', e)
    searchError.value = e?.message ?? 'Ошибка загрузки'
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  if (pollInterval) clearTimeout(pollInterval)
  stopGamePolling()
  if (timeoutSkipHideTimer) clearTimeout(timeoutSkipHideTimer)
  if (wsReconnectTimer) {
    clearTimeout(wsReconnectTimer)
    wsReconnectTimer = null
  }
  if (wsInitialStateTimer) {
    clearTimeout(wsInitialStateTimer)
    wsInitialStateTimer = null
  }
  if (ws) {
    ws.close()
    ws = null
  }
  resetTurnTimer()
})

function resetMatchState() {
  stopMatchmakingPolling()
  stopGamePolling()
  matchId.value = null
  gameBoard.value = null
  handCards.value = []
  score.value = { me: 0, opponent: 0 }
  scoreJustUpdated.value = null
  winnerUserId.value = null
  showEndOverlay.value = false
  currentTurnUserId.value = null
  resetTurnTimer()
  try {
    window.sessionStorage.removeItem(MATCH_SESSION_KEY)
  } catch {
    // ignore
  }
}

async function playAgain() {
  resetMatchState()
  status.value = 'search'
  await startSearch()
}

watch(
  () => status.value,
  (s) => {
    if (s === 'playing') {
      setTimeout(() => {
        tutorial.trigger('battle_intro')
        tutorial.trigger('battle_select_card') // в очередь — покажется после «Понятно»
      }, 600)
    }
  },
)

watch(
  () => matchId.value,
  (mid) => {
    try {
      if (mid) {
        window.sessionStorage.setItem(MATCH_SESSION_KEY, mid)
      } else {
        window.sessionStorage.removeItem(MATCH_SESSION_KEY)
      }
    } catch {
      // ignore
    }
  },
)

</script>

<style scoped>
@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.18; }
  50% { transform: translate(4px, -6px) scale(1.02); opacity: 0.24; }
}
@keyframes float-delayed {
  0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.12; }
  50% { transform: translate(-3px, 4px) scale(1.01); opacity: 0.18; }
}
@keyframes score-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.15); }
}
@keyframes slot-pulse {
  0%, 100% { border-color: rgba(250, 204, 21, 0.5); }
  50% { border-color: rgba(250, 204, 21, 0.9); }
}
@keyframes page-in {
  0% { opacity: 0; transform: translateY(8px); }
  100% { opacity: 1; transform: translateY(0); }
}
@keyframes card-capture {
  0% {
    transform: scale(1) translateX(0) translateY(0) rotate(0deg);
    box-shadow: 0 0 0 rgba(0,0,0,0);
  }
  25% {
    transform: scale(1.25) translateX(-16px) translateY(-8px) rotate(-12deg);
    box-shadow: 0 0 40px rgba(250,204,21,0.9);
  }
  50% {
    transform: scale(1.3) translateX(16px) translateY(4px) rotate(12deg);
    box-shadow: 0 0 50px rgba(250,204,21,0.95);
  }
  75% {
    transform: scale(1.15) translateX(-8px) translateY(-4px) rotate(-4deg);
  }
  100% {
    transform: scale(1) translateX(0) translateY(0) rotate(0deg);
    box-shadow: 0 0 24px rgba(248,250,252,0.8);
  }
}
@keyframes card-capture-spark {
  0% {
    transform: scale(1) rotate(0deg);
    box-shadow: 0 0 0 rgba(250,204,21,0);
    filter: saturate(1);
  }
  30% {
    transform: scale(1.28) rotate(-10deg);
    box-shadow: 0 0 48px rgba(250,204,21,0.95);
    filter: saturate(1.35);
  }
  70% {
    transform: scale(1.18) rotate(7deg);
    box-shadow: 0 0 34px rgba(250,204,21,0.75);
  }
  100% {
    transform: scale(1) rotate(0deg);
    box-shadow: 0 0 18px rgba(248,250,252,0.55);
    filter: saturate(1);
  }
}

@keyframes card-capture-flash {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 rgba(226,232,240,0);
    filter: brightness(1);
  }
  20% {
    transform: scale(1.22);
    box-shadow: 0 0 60px rgba(226,232,240,0.98);
    filter: brightness(1.5);
  }
  55% {
    transform: scale(1.08);
    box-shadow: 0 0 28px rgba(226,232,240,0.7);
    filter: brightness(1.15);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 14px rgba(248,250,252,0.5);
    filter: brightness(1);
  }
}
.animate-float { animation: float 8s ease-in-out infinite; }
.animate-float-delayed { animation: float-delayed 10s ease-in-out infinite; animation-delay: -2s; }
.animate-score-pulse { animation: score-pulse 0.5s ease-out; }
.animate-slot-pulse { animation: slot-pulse 2s ease-in-out infinite; }
.animate-card-capture {
  animation: card-capture 1.5s cubic-bezier(0.22, 0.61, 0.36, 1) forwards;
  transform-origin: center center;
  z-index: 10;
}
.animate-card-capture-spark {
  animation: card-capture-spark 1.5s cubic-bezier(0.22, 0.61, 0.36, 1) forwards;
  transform-origin: center center;
  z-index: 10;
}
.animate-card-capture-flash {
  animation: card-capture-flash 1.5s ease-out forwards;
  transform-origin: center center;
  z-index: 10;
}
.animate-page-in { animation: page-in 0.4s ease-out; }

.fade-enter-active,
.fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }

/* появление карты на поле */
.card-appear-enter-active { transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); }
.card-appear-leave-active { transition: all 0.2s ease-in; }
.card-appear-enter-from {
  opacity: 0;
  transform: scale(0.6);
}
.card-appear-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

/* карта уходит из руки */
.hand-card-move { transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1); }
.hand-card-leave-active { transition: all 0.35s ease-out; position: absolute; }
.hand-card-leave-to {
  opacity: 0;
  transform: scale(0.5);
}

/* --------- Card skin effects (no borders) --------- */
.card-skin-neon-fire {
  /* inset — не обрезается overflow-hidden */
  box-shadow:
    inset 0 0 0 999px rgba(0,0,0,0),
    inset 0 0 22px rgba(239, 68, 68, 0.55),
    inset 0 0 44px rgba(248, 113, 113, 0.22);
  filter: saturate(1.08);
}
.card-skin-neon-ice {
  box-shadow:
    inset 0 0 0 999px rgba(0,0,0,0),
    inset 0 0 22px rgba(56, 189, 248, 0.55),
    inset 0 0 44px rgba(59, 130, 246, 0.20);
  filter: saturate(1.1);
}
.card-skin-neon-gold {
  box-shadow:
    inset 0 0 0 999px rgba(0,0,0,0),
    inset 0 0 20px rgba(250, 204, 21, 0.45),
    inset 0 0 42px rgba(251, 191, 36, 0.18);
  filter: saturate(1.06);
}
.card-skin-neon-other {
  box-shadow:
    inset 0 0 0 999px rgba(0,0,0,0),
    inset 0 0 18px rgba(34, 211, 238, 0.30),
    inset 0 0 38px rgba(16, 185, 129, 0.16);
  filter: saturate(1.05);
}

.card-overlay-fire {
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 60, 60, 0.35), transparent 55%),
    radial-gradient(circle at 75% 70%, rgba(255, 170, 0, 0.20), transparent 62%),
    linear-gradient(135deg, rgba(239,68,68,0.12), transparent 60%);
  mix-blend-mode: screen;
  opacity: 1;
}
.card-overlay-carbon {
  background:
    radial-gradient(circle at 30% 20%, rgba(148, 163, 184, 0.26), transparent 55%),
    radial-gradient(circle at 75% 75%, rgba(15, 23, 42, 0.85), transparent 60%),
    linear-gradient(135deg, rgba(30, 41, 59, 0.85), rgba(15, 23, 42, 0.90));
  mix-blend-mode: soft-light;
  opacity: 0.85;
}
.card-overlay-holo {
  background:
    radial-gradient(circle at 20% 20%, rgba(244, 114, 182, 0.32), transparent 55%),
    radial-gradient(circle at 80% 30%, rgba(56, 189, 248, 0.28), transparent 60%),
    radial-gradient(circle at 40% 80%, rgba(129, 140, 248, 0.30), transparent 60%),
    linear-gradient(135deg, rgba(16,185,129,0.12), rgba(250, 204, 21, 0.10));
  mix-blend-mode: screen;
  opacity: 0.95;
}
.card-overlay-ice {
  background:
    radial-gradient(circle at 30% 25%, rgba(56, 189, 248, 0.32), transparent 55%),
    radial-gradient(circle at 75% 70%, rgba(59, 130, 246, 0.22), transparent 62%),
    linear-gradient(135deg, rgba(59,130,246,0.10), transparent 60%);
  mix-blend-mode: screen;
  opacity: 1;
}
.card-overlay-gold {
  background:
    radial-gradient(circle at 30% 25%, rgba(250, 204, 21, 0.28), transparent 55%),
    radial-gradient(circle at 75% 70%, rgba(251, 191, 36, 0.18), transparent 62%),
    linear-gradient(135deg, rgba(251,191,36,0.10), transparent 60%);
  mix-blend-mode: screen;
  opacity: 1;
}
.card-overlay-other {
  background:
    radial-gradient(circle at 25% 20%, rgba(148, 163, 184, 0.26), transparent 55%),
    radial-gradient(circle at 80% 30%, rgba(56, 189, 248, 0.30), transparent 60%),
    radial-gradient(circle at 40% 80%, rgba(34, 197, 94, 0.26), transparent 60%);
  mix-blend-mode: screen;
  opacity: 0.9;
}

/* --------- Capture overlays (visible) --------- */
@keyframes capture-overlay-pop {
  0% { opacity: 0; transform: scale(0.7); }
  25% { opacity: 1; transform: scale(1.08); }
  100% { opacity: 0; transform: scale(1.35); }
}
.capture-overlay-spark,
.capture-overlay-flash,
.capture-overlay-pulse {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: visible;
}
.capture-overlay-spark::before,
.capture-overlay-flash::before,
.capture-overlay-pulse::before {
  content: '';
  position: absolute;
  inset: 6%;
  border-radius: 999px;
  border: 0 solid transparent;
  box-shadow: 0 0 0 rgba(0,0,0,0);
  background:
    radial-gradient(circle at 50% 30%, rgba(252, 211, 77, 0.40), transparent 55%),
    radial-gradient(circle at 50% 80%, rgba(252, 211, 77, 0.32), transparent 65%);
  mix-blend-mode: screen;
  animation: capture-overlay-pop 0.9s ease-out forwards;
}
.capture-overlay-spark::before {
  border-width: 3px;
  border-color: rgba(250, 204, 21, 0.95);
  box-shadow: 0 0 40px rgba(250, 204, 21, 0.9), 0 0 80px rgba(250, 204, 21, 0.7);
}
.capture-overlay-flash::before {
  border-width: 3px;
  border-color: rgba(226, 232, 240, 0.98);
  box-shadow: 0 0 46px rgba(226, 232, 240, 0.95), 0 0 90px rgba(226, 232, 240, 0.7);
}
.capture-overlay-pulse::before {
  border-width: 2px;
  border-color: rgba(56, 189, 248, 0.9);
  box-shadow: 0 0 32px rgba(56, 189, 248, 0.8), 0 0 68px rgba(45, 212, 191, 0.6);
  background:
    radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.40), transparent 55%),
    radial-gradient(circle at 50% 80%, rgba(45, 212, 191, 0.30), transparent 65%);
}
</style>

