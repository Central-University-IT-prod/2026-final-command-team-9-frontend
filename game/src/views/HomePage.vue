<template>
  <div
    class="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-[#020617] via-slate-950 to-[#020617] text-emerald-50 px-3 py-2 overflow-hidden"
  >
    <div class="pointer-events-none absolute -top-24 -left-10 h-52 w-52 rounded-full bg-yellow-400/18 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-emerald-400/12 blur-3xl" />
    <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_5%,rgba(250,204,21,0.18),transparent_60%)]" />

    <div class="relative z-10 mx-auto flex h-[calc(100vh-16px)] max-h-[calc(100vh-16px)] w-full max-w-lg flex-col gap-3 animate-page-in">
      <!-- верхний мини‑профиль -->
      <section
        class="relative flex items-center gap-3 rounded-2xl bg-yellow-900/40 px-3 py-2 sm:px-4 sm:py-3 border border-yellow-400/70 shrink-0 cursor-pointer transition
               hover:bg-yellow-900/50 hover:border-yellow-300/90 hover:shadow-[0_0_26px_rgba(250,204,21,0.35)] hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.99]"
        @click="!profileLoading && goToProfile()"
      >
        <template v-if="profileLoading">
          <div class="flex items-center gap-3 w-full animate-pulse">
            <div class="size-11 rounded-2xl bg-slate-800/80" />
            <div class="flex-1 space-y-1.5">
              <div class="h-3 w-32 rounded bg-slate-800/90" />
              <div class="h-3 w-40 rounded bg-slate-800/80" />
            </div>
            <div class="space-y-1 text-right">
              <div class="h-3 w-16 rounded bg-slate-800/80" />
              <div class="h-3 w-20 rounded bg-slate-800/70" />
            </div>
          </div>
        </template>
        <template v-else>
        <div
          class="relative size-11 rounded-2xl bg-black/80 border border-yellow-300/80 shadow-[0_0_18px_rgba(250,204,21,0.7)] flex items-center justify-center overflow-hidden"
        >
          <div class="absolute inset-[2px] rounded-[18px] bg-gradient-to-br from-emerald-900 via-black to-emerald-950" />
          <img
            v-if="avatarUrl"
            :src="avatarUrl"
            alt="Аватар"
            class="relative z-10 h-full w-full object-cover rounded-[18px]"
          >
          <span
            v-else
            class="relative z-10 text-sm font-semibold text-yellow-200"
          >
            {{ profile.user.display_name?.[0] ?? 'T' }}
          </span>
        </div>
        <div class="flex-1 min-w-0 pt-2 sm:pt-0">
          <div class="flex items-center gap-2 flex-wrap">
            <p class="text-sm font-medium text-emerald-50 break-words">
              {{ profile.user.display_name }}
            </p>
          </div>
        <!-- титул/роль: всегда отдельной строкой (без absolute), чтобы не налезало -->
          <span
            v-if="equippedTitle"
          class="mt-1 inline-flex text-[10px] px-2 py-0.5 rounded-full border border-yellow-400/70 bg-black/70 text-yellow-200 max-w-full truncate"
          >
            {{ equippedTitle }}
          </span>
          <p class="text-[12px] text-emerald-300/90 flex items-center gap-1">
            <span class="shrink-0">ID:</span>
            <span class="font-mono text-yellow-200 max-w-full overflow-x-auto whitespace-nowrap">
              {{ profile.user.id }}
            </span>
          </p>
        </div>
        <span class="inline-flex flex-col items-end text-[10px] text-yellow-100/95 leading-snug gap-0.5 shrink-0 pl-2">
          <span class="text-xs font-semibold text-emerald-200">
            {{ formattedMMR }}
          </span>
          <span v-if="leagueName" class="text-[10px] font-semibold text-emerald-300/85">
            {{ leagueName }}
          </span>
          <span
            v-if="mySeasonXp != null"
            class="text-xs font-semibold text-yellow-200/95"
          >
            Сезон: {{ mySeasonXp }} XP
          </span>
        </span>

        <!-- подсказка внутри самого блока: в центре снизу -->
        <div
          class="pointer-events-none absolute inset-x-0 -bottom-2 flex justify-center"
        >
          <span
            class="inline-flex items-center gap-1 rounded-full border border-yellow-300/80 bg-black/85 px-2.5 py-0.5 text-[10px] font-medium text-yellow-200 shadow-[0_0_14px_rgba(250,204,21,0.45)]"
          >
            <span>Открыть профиль</span>
            <span class="text-xs leading-none">›</span>
          </span>
        </div>

        </template>
      </section>

      <!-- основной раздел боя -->
      <div
        class="flex min-h-0 flex-1 flex-col justify-start rounded-[28px] border border-yellow-300/80 bg-gradient-to-br from-yellow-300/14 via-[#020617] to-black shadow-[0_30px_80px_rgba(15,23,42,0.98)] backdrop-blur-xl px-5 sm:px-6 py-5 sm:py-8 gap-4 my-1"
      >
        <header class="space-y-3 text-left shrink-0">
          <h1 class="text-[28px] font-semibold leading-tight text-zinc-50">
            Быстрый бой 3×3
          </h1>
          <p class="text-sm text-emerald-50/90">
            Сыграй короткий матч, не выходя из приложения банка.
          </p>
        </header>

        <!-- центральная зона: превью поля / карты -->
        <section
            class="relative flex min-h-[120px] flex-1 max-h-[380px] items-center justify-center overflow-hidden rounded-2xl border border-yellow-300/80 bg-gradient-to-br from-[#020617] via-emerald-950 to-yellow-900/35 px-4 py-4 sm:px-5 sm:py-5"
        >
          <div class="pointer-events-none absolute -top-20 -right-6 h-40 w-40 rounded-full bg-yellow-300/35 blur-3xl" />

          <div class="relative z-10 flex items-center gap-6">
            <div class="flex flex-col gap-3">
              <div class="h-22 w-15 sm:h-24 sm:w-16 rounded-xl border border-emerald-400/70 bg-gradient-to-br from-emerald-400/40 via-emerald-700/40 to-black/80 shadow-[0_18px_34px_rgba(0,0,0,0.95)] rotate-[-10deg]" />
              <div class="h-22 w-15 sm:h-24 sm:w-16 rounded-xl border border-yellow-400/70 bg-gradient-to-br from-yellow-300/40 via-amber-400/20 to-black/90 shadow-[0_20px_38px_rgba(0,0,0,0.98)] rotate-[6deg]" />
            </div>

            <div class="grid grid-cols-3 gap-2.5">
              <div
                v-for="cell in 9"
                :key="cell"
                :class="[
                  'h-10.5 w-10.5 sm:h-11 sm:w-11 rounded-xl border shadow-[0_0_18px_rgba(250,204,21,0.45)] transition-transform',
                  cell === 5
                    ? 'border-yellow-300 bg-gradient-to-br from-yellow-300/70 via-amber-300/50 to-yellow-500/40'
                    : 'border-yellow-400/80 bg-gradient-to-br from-yellow-300/25 via-yellow-200/10 to-slate-900',
                ]"
              />
            </div>
          </div>
        </section>

        <!-- кнопки боёв -->
        <section class="space-y-3 pb-1 shrink-0">
          <button
            type="button"
            class="group relative w-full overflow-hidden rounded-2xl border border-yellow-300/90 bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-300 px-5 py-3.5 text-left shadow-[0_18px_40px_rgba(0,0,0,0.9)] transition active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
            :disabled="profileLoading"
            @click="!profileLoading && goToGame()"
          >
            <div
              class="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-[radial-gradient(circle_at_0%_0%,rgba(255,255,255,0.4),transparent_55%)]"
            />
            <div class="relative z-10 flex items-center justify-between gap-5">
              <div class="flex-1 min-w-0">
                <p class="text-base font-semibold text-black">
                  {{ profileLoading ? 'Загрузка профиля...' : (hasActiveMatch ? 'Вернуться в бой' : 'В бой') }}
                </p>
                <p class="mt-1.5 text-xs text-black/80">
                  {{ profileLoading ? 'Подготавливаем данные игрока.' : (hasActiveMatch ? 'Продолжить активный матч.' : 'Старт матча 3×3 с твоей активной колодой.') }}
                </p>
                <p class="mt-1 w-full text-[10px] text-black/80 opacity-80 text-center">
                  Нажми на карточку, чтобы сразу перейти в бой
                </p>
              </div>
              <span
                class="inline-flex items-center justify-center rounded-full bg-black text-yellow-300 text-xs font-semibold px-3 py-1 shadow-[0_0_18px_rgba(0,0,0,0.7)]"
              >
                PvP
              </span>
            </div>
          </button>

          <div class="flex items-center gap-3">
            <div class="h-px flex-1 bg-yellow-300/25" />
            <span class="text-[10px] uppercase tracking-[0.18em] text-emerald-100/55">
              или
            </span>
            <div class="h-px flex-1 bg-yellow-300/25" />
          </div>

          <button
            type="button"
            class="group relative w-full overflow-hidden rounded-2xl border border-emerald-400/80 bg-gradient-to-r from-emerald-500/40 via-emerald-700/60 to-slate-950 px-5 py-3 text-left shadow-[0_16px_36px_rgba(0,0,0,0.9)] transition active:scale-[0.98]"
            @click="openFriendsBattle()"
          >
            <div
              class="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-[radial-gradient(circle_at_100%_0%,rgba(45,212,191,0.45),transparent_55%)]"
            />
            <div class="relative z-10 flex items-center justify-between gap-5">
              <div class="flex-1 min-w-0">
                <p class="text-base font-semibold text-emerald-50">
                  Битва с другом
                </p>
                <p class="mt-1.5 text-xs text-emerald-100/80">
                  Пригласи друга в приватный матч 3×3.
                </p>
                <p class="mt-1 w-full text-[10px] text-emerald-100/75 opacity-90 text-center">
                  Нажми здесь, чтобы создать ссылку и поделиться ею
                </p>
              </div>
              <span
                class="inline-flex items-center justify-center rounded-full bg-black text-emerald-300 text-xs font-semibold px-3 py-1 shadow-[0_0_18px_rgba(0,0,0,0.7)]"
              >
                PvP&nbsp;Friend
              </span>
            </div>
          </button>

          <div class="h-1" />
        </section>
      </div>
    </div>

    <!-- модалка битвы с другом -->
    <div
      v-if="friendsModalOpen"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      @click.self="friendsModalOpen = false"
    >
      <div class="w-full max-w-md rounded-3xl bg-[#020617]/98 border border-emerald-400/70 shadow-[0_24px_60px_rgba(0,0,0,0.9)] p-5 space-y-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-lg font-semibold text-emerald-50">
              Битва с другом
            </h2>
            <p class="text-[11px] text-emerald-200/80">
              Введи ID друга или выбери его из списка, либо прими приглашение.
            </p>
          </div>
          <button
            type="button"
            class="text-xs px-2 py-1 rounded-full bg-slate-800/80 text-emerald-100 border border-slate-600/80"
            @click="friendsModalOpen = false"
          >
            Закрыть
          </button>
        </div>

        <div v-if="friendsLoading" class="space-y-3 animate-pulse">
          <div class="h-3 w-32 rounded bg-slate-800/80" />
          <div
            v-for="n in 3"
            :key="`friend-skeleton-${n}`"
            class="h-8 rounded-xl bg-slate-900/80"
          />
        </div>

        <div v-else class="space-y-4">
          <div class="rounded-2xl border border-slate-700/80 bg-slate-900/70 px-3 py-3 space-y-2">
            <p class="text-[11px] font-semibold text-emerald-200/90">
              Добавить друга по ID
            </p>
            <p class="text-[10px] text-emerald-300/80">
              Попроси друга открыть главную страницу и скопировать свой ID сверху. Вставь его сюда, чтобы добавить в друзья, а потом пригласить в бой ниже.
            </p>
            <div class="flex items-center gap-2">
              <input
                v-model="manualFriendId"
                type="text"
                autocomplete="off"
                spellcheck="false"
                class="flex-1 rounded-xl border border-slate-700/80 bg-black/60 px-3 py-1.5 text-[11px] text-emerald-50 placeholder:text-emerald-300/40 focus:outline-none focus:border-emerald-400 focus:ring-0"
                placeholder="Например, usr_abcd1234"
                @keyup.enter="inviteById"
              >
              <button
                v-if="profile?.user?.id"
                type="button"
                class="rounded-xl px-2.5 py-1.5 text-[10px] font-semibold bg-slate-800/90 border border-emerald-400/70 text-emerald-100 hover:bg-slate-700/90 active:scale-[0.97]"
                @click="copyMyId()"
              >
                Скопировать мой ID
              </button>
              <button
                type="button"
                class="rounded-xl px-3 py-1.5 text-[11px] font-semibold bg-emerald-500/90 text-black hover:bg-emerald-400 disabled:bg-emerald-900/60 disabled:text-emerald-300/60 active:scale-[0.97]"
                :disabled="!manualFriendId.trim() || manualInviteLoading"
                @click="inviteById"
              >
                {{ manualInviteLoading ? 'Добавляем...' : 'Добавить' }}
              </button>
            </div>
          </div>

          <div>
            <p class="text-[11px] font-semibold text-emerald-200/90 mb-1">
              Друзья
            </p>
            <div v-if="friends.length === 0" class="text-[11px] text-emerald-300/80">
              Список друзей пуст. Добавь друзей в разделе банка.
            </div>
            <div v-else class="space-y-2 max-h-40 overflow-y-auto pr-1">
              <div
                v-for="friend in friends"
                :key="friend.user_id"
                class="flex items-center justify-between rounded-xl bg-slate-900/80 border border-slate-700/80 px-3 py-2 text-[11px]"
              >
                <div class="flex flex-col">
                  <span class="font-semibold text-emerald-50">
                    {{ friend.display_name ?? friend.username ?? friend.user_id }}
                  </span>
                  <span class="text-emerald-300/80">
                    {{ friend.league ?? '' }}
                  </span>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="rounded-full px-3 py-1 text-[11px] font-semibold bg-emerald-500/90 text-black hover:bg-emerald-400 active:scale-[0.97]"
                    @click="onInviteFriend(friend)"
                  >
                    Пригласить
                  </button>
                  <button
                    type="button"
                    class="rounded-full px-3 py-1 text-[11px] font-semibold bg-slate-800 text-emerald-200 hover:bg-slate-700 active:scale-[0.97]"
                    @click="onRemoveFriend(friend)"
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div>
            <p class="text-[11px] font-semibold text-emerald-200/90 mb-1">
              Мои приглашения
            </p>
            <div v-if="outgoingInvites.length === 0" class="text-[11px] text-emerald-300/80">
              Нет отправленных приглашений.
            </div>
            <div v-else class="space-y-2 max-h-28 overflow-y-auto pr-1">
              <div
                v-for="invite in outgoingInvites"
                :key="invite.invite_id"
                class="flex items-center justify-between rounded-xl bg-slate-900/80 border border-yellow-500/60 px-3 py-2 text-[11px]"
              >
                <div class="flex flex-col">
                  <span class="font-semibold text-emerald-50">
                    {{ getFriendDisplayName(invite.to_user_id) ?? invite.to_user_id }}
                  </span>
                  <span class="text-emerald-300/80">
                    Ожидает ответа
                  </span>
                </div>
                <button
                  type="button"
                  class="rounded-full px-3 py-1 text-[11px] font-semibold bg-slate-700 text-emerald-200 hover:bg-slate-600 active:scale-[0.97]"
                  :disabled="cancelingInviteId === invite.invite_id"
                  @click="onCancelOutgoingInvite(invite)"
                >
                  {{ cancelingInviteId === invite.invite_id ? 'Отмена...' : 'Отменить' }}
                </button>
              </div>
            </div>
          </div>

          <div>
            <p class="text-[11px] font-semibold text-emerald-200/90 mb-1">
              Входящие приглашения
            </p>
            <div v-if="incomingInvites.length === 0" class="text-[11px] text-emerald-300/80">
              Пока нет активных приглашений.
            </div>
            <div v-else class="space-y-2 max-h-32 overflow-y-auto pr-1">
              <div
                v-for="invite in incomingInvites"
                :key="invite.invite_id"
                class="flex items-center justify-between rounded-xl bg-slate-900/80 border border-emerald-500/80 px-3 py-2 text-[11px]"
              >
                <div class="flex flex-col">
                  <span class="font-semibold text-emerald-50">
                    {{ invite.from_display_name ?? invite.from_user_id }}
                  </span>
                  <span class="text-emerald-300/80">
                    Приглашение в матч 3×3
                  </span>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="rounded-full px-3 py-1 text-[11px] font-semibold bg-yellow-300 text-black hover:bg-yellow-200 active:scale-[0.97]"
                    @click="onAcceptInvite(invite)"
                  >
                    Принять
                  </button>
                  <button
                    type="button"
                    class="rounded-full px-3 py-1 text-[11px] font-semibold bg-slate-800 text-emerald-200 hover:bg-slate-700 active:scale-[0.97]"
                    @click="onRemoveFriendFromInvite(invite)"
                  >
                    Удалить из друзей
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useProfileStore } from '@/stores/profileStore'
import { useCosmeticsStore } from '@/stores/cosmeticsStore'
import { fetchAllCards } from '@/api/cards'
import { getCurrentUserActiveDeckCached } from '@/api/users'
import { fetchActiveMatch } from '@/api/matches'
import { showToast } from '@/utils/toast'
import { API_BASE_URL, getAccessToken } from '@/api/http'
import { fetchFriends, fetchIncomingInvites, fetchOutgoingInvites, createFriendlyInvite, acceptFriendlyInvite, cancelFriendlyInvite, addFriend, deleteFriend } from '@/api/friends'
import { useTutorialManager } from '@/tutorial/TutorialManager.js'

const { profile, loading: profileLoading, refreshProfile } = useProfileStore()
const tutorial = useTutorialManager()
const { equipped: equippedCosmetics, getTitleText, getAvatarImageUrl } = useCosmeticsStore()
const friends = ref([])
const incomingInvites = ref([])
const outgoingInvites = ref([])
const friendsModalOpen = ref(false)
const friendsLoading = ref(false)
const activeDeckId = ref(null)
let activeDeckLoaded = false
const manualFriendId = ref('')
const manualInviteLoading = ref(false)
const cancelingInviteId = ref(null)
const hasActiveMatch = ref(false)

const PENDING_REWARDS_TOASTS_KEY = 'tt_pending_rewards_toasts'
const SUPPRESS_TROPHIES_TOAST_ONCE_KEY = 'tt_suppress_trophies_toast_once'

async function copyMyId() {
  const id = profile.value?.user?.id
  if (!id) return
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(id)
    } else {
      const el = document.createElement('textarea')
      el.value = id
      el.setAttribute('readonly', '')
      el.style.position = 'absolute'
      el.style.left = '-9999px'
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    showToast('ID скопирован в буфер обмена')
  } catch (e) {
    console.error('Не удалось скопировать ID', e)
    showToast('Не получилось скопировать ID')
  }
}

function flushPendingLobbyToasts() {
  try {
    const raw = window.sessionStorage.getItem(PENDING_REWARDS_TOASTS_KEY)
    if (!raw) return
    const arr = JSON.parse(raw)
    window.sessionStorage.removeItem(PENDING_REWARDS_TOASTS_KEY)
    const toasts = Array.isArray(arr)
      ? Array.from(new Set(arr.map((t) => String(t)).filter(Boolean)))
      : []
    if (!toasts.length) return
    // Если уже есть тосты матча с трофеями/MMR — не показываем второй раз
    // авто-тост из checkRankAndUnlocks() (иначе выходит "+100" дважды).
    if (toasts.some((t) => /трофе/i.test(t) || /mmr/i.test(t))) {
      try { window.sessionStorage.setItem(SUPPRESS_TROPHIES_TOAST_ONCE_KEY, '1') } catch {}
    }
    // небольшая задержка, чтобы не перебить анимацию входа
    setTimeout(() => {
      toasts.forEach((t) => showToast(String(t)))
    }, 350)
  } catch {
    // ignore
  }
}

const equippedTitle = computed(() => {
  const id = equippedCosmetics.value?.title
  return id ? getTitleText(id) : null
})

const avatarUrl = computed(() => {
  // Приоритет: экипированный аватар из магазина
  const equippedAvatarId = equippedCosmetics.value?.avatar
  if (equippedAvatarId) {
    const url = getAvatarImageUrl(equippedAvatarId)
    if (url) return url
  }
  const apiAvatar = profile.value.user.avatar_url
  if (apiAvatar) return apiAvatar
  const seed = encodeURIComponent(profile.value.user.id ?? profile.value.user.display_name ?? '')
  return `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${seed}&radius=24`
})

const formattedMMR = computed(() => {
  const trophies = profile.value?.rating?.trophies ?? 0
  return `${trophies.toLocaleString('ru-RU')} трофеев (MMR)`
})

const leagueName = computed(() => {
  const r = profile.value?.rating
  return r?.league_name ?? r?.league ?? r?.rank ?? r?.tier ?? null
})

const mySeasonXp = computed(() => profile.value?.stats?.season_xp ?? null)

const router = useRouter()

function goToGame() {
  router.push({ name: 'game' })
}

function goToProfile() {
  router.push({ name: 'profile' })
}

async function reloadFriendsAndInvites() {
  try {
    friendsLoading.value = true
    const [friendsData, incomingData, outgoingData] = await Promise.all([
      fetchFriends().catch(() => ({ items: [] })),
      fetchIncomingInvites().catch(() => ({ items: [] })),
      fetchOutgoingInvites().catch(() => ({ items: [] })),
    ])
    friends.value = friendsData?.items ?? friendsData ?? []
    incomingInvites.value = incomingData?.items ?? incomingData ?? []
    outgoingInvites.value = outgoingData?.items ?? outgoingData ?? []
  } catch (e) {
    console.error('Не удалось загрузить друзей/инвайты', e)
    showToast('Не удалось загрузить друзей')
  } finally {
    friendsLoading.value = false
  }
}

async function ensureActiveDeckId() {
  if (activeDeckLoaded && activeDeckId.value) return
  try {
    const deck = await getCurrentUserActiveDeckCached()
    activeDeckId.value = deck?.id ?? deck?.deck?.id ?? null
  } catch (e) {
    console.warn('Не удалось получить активную колоду для friend-матча', e)
    activeDeckId.value = null
  } finally {
    activeDeckLoaded = true
  }
}

async function openFriendsBattle() {
  try {
    friendsModalOpen.value = true
    await reloadFriendsAndInvites()
  } catch (e) {
    console.error('Не удалось загрузить друзей/инвайты', e)
    showToast('Не удалось загрузить друзей')
  }
}

async function onInviteFriend(friend) {
  try {
    await ensureActiveDeckId()
    const payload = {}
    if (activeDeckId.value) {
      payload.deck_id = activeDeckId.value
    }
    await createFriendlyInvite(friend.user_id, payload)
    showToast(`Приглашение отправлено игроку ${friend.display_name}`)
    await reloadFriendsAndInvites()
  } catch (e) {
    const msg = e?.response?.data?.message ?? e?.message ?? 'Не удалось отправить приглашение'
    showToast(msg)
  }
}

async function inviteById() {
  const id = manualFriendId.value.trim()
  if (!id || manualInviteLoading.value) return
  try {
    manualInviteLoading.value = true
    await addFriend(id)
    showToast(`Игрок ${id} добавлен в друзья`)
    manualFriendId.value = ''
    await reloadFriendsAndInvites()
  } catch (e) {
    const msg = e?.response?.data?.message ?? e?.message ?? 'Не удалось добавить друга'
    showToast(msg)
  } finally {
    manualInviteLoading.value = false
  }
}

function getFriendDisplayName(userId) {
  const friend = friends.value.find((f) => f.user_id === userId)
  return friend ? (friend.display_name ?? friend.username) : null
}

async function onCancelOutgoingInvite(invite) {
  if (!invite?.invite_id) return
  try {
    cancelingInviteId.value = invite.invite_id
    await cancelFriendlyInvite(invite.invite_id)
    showToast('Приглашение отменено')
    await reloadFriendsAndInvites()
  } catch (e) {
    const msg = e?.response?.data?.message ?? e?.message ?? 'Не удалось отменить приглашение'
    showToast(msg)
  } finally {
    cancelingInviteId.value = null
  }
}

async function onRemoveFriendFromInvite(invite) {
  const userId = invite.from_user_id
  if (!userId) return
  try {
    await deleteFriend(userId)
    showToast('Игрок удалён из друзей')
    await reloadFriendsAndInvites()
  } catch (e) {
    const msg = e?.response?.data?.message ?? e?.message ?? 'Не удалось удалить из друзей'
    showToast(msg)
  }
}

async function onRemoveFriend(friend) {
  const userId = friend.user_id
  if (!userId) return
  try {
    await deleteFriend(userId)
    showToast('Игрок удалён из друзей')
    await reloadFriendsAndInvites()
  } catch (e) {
    const msg = e?.response?.data?.message ?? e?.message ?? 'Не удалось удалить из друзей'
    showToast(msg)
  }
}

const MATCH_SESSION_KEY = 'tt_current_match_id'

function buildUserWsUrl() {
  const basePath = API_BASE_URL.replace(/https?:\/\/[^/]+/i, '').replace(/\/$/, '') || ''
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const host = window.location.host
  let url = `${protocol}//${host}${basePath}/ws?role=player`
  const token = getAccessToken()
  if (token) url += `&token=${encodeURIComponent(token)}`
  return url
}

let homeUserWs = null
let homeWsPingInterval = null
let homeWsReconnectTimer = null
let homeWsAlive = false

function connectHomeUserWs() {
  if (!getAccessToken()) return
  if (homeWsReconnectTimer) { clearTimeout(homeWsReconnectTimer); homeWsReconnectTimer = null }
  if (homeWsPingInterval) { clearInterval(homeWsPingInterval); homeWsPingInterval = null }
  try {
    if (homeUserWs && (homeUserWs.readyState === WebSocket.OPEN || homeUserWs.readyState === WebSocket.CONNECTING)) {
      homeUserWs.close()
    }
    homeUserWs = new WebSocket(buildUserWsUrl())
    homeWsAlive = true

    homeUserWs.onopen = () => {
      homeWsPingInterval = setInterval(() => {
        if (homeUserWs?.readyState === WebSocket.OPEN) {
          homeUserWs.send(JSON.stringify({ action: 'ping' }))
        }
      }, 30_000)
    }

    homeUserWs.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        const eventName = msg?.event ?? msg?.type
        const payload = msg?.payload ?? msg
        if (eventName === 'pong') return

        if (eventName === 'friendly.invite.accepted') {
          const mid = payload?.match_id ?? msg?.match_id
          if (mid) {
            try { window.sessionStorage.setItem(MATCH_SESSION_KEY, mid) } catch {}
            router.push({ name: 'game' })
          }
          return
        }

        if (eventName === 'friendly.invite.sent') {
          const inv = payload?.invite
          if (inv && !outgoingInvites.value.some((i) => i.invite_id === inv.invite_id)) {
            outgoingInvites.value.push(inv)
          }
          return
        }

        if (eventName === 'friendly.invite.received') {
          const inv = payload?.invite
          if (inv && !incomingInvites.value.some((i) => i.invite_id === inv.invite_id)) {
            incomingInvites.value.push(inv)
          }
          return
        }

        if (eventName === 'friendly.invite.rejected') {
          const inv = payload?.invite
          if (inv) {
            outgoingInvites.value = outgoingInvites.value.filter((i) => i.invite_id !== inv.invite_id)
            const name = getFriendDisplayName(inv.to_user_id) ?? inv.to_user_id
            showToast(`${name} отклонил приглашение`)
          }
          return
        }

        if (eventName === 'friendly.invite.canceled') {
          const inv = payload?.invite
          if (inv) {
            incomingInvites.value = incomingInvites.value.filter((i) => i.invite_id !== inv.invite_id)
          }
          return
        }
      } catch {
        // ignore
      }
    }

    homeUserWs.onclose = () => {
      homeUserWs = null
      if (homeWsPingInterval) { clearInterval(homeWsPingInterval); homeWsPingInterval = null }
      if (homeWsAlive) {
        homeWsReconnectTimer = setTimeout(() => { homeWsReconnectTimer = null; connectHomeUserWs() }, 2000)
      }
    }
    homeUserWs.onerror = () => {}
  } catch (e) {
    console.warn('[Home] user WS connect failed', e?.message ?? e)
  }
}

function disconnectHomeUserWs() {
  homeWsAlive = false
  if (homeWsReconnectTimer) { clearTimeout(homeWsReconnectTimer); homeWsReconnectTimer = null }
  if (homeWsPingInterval) { clearInterval(homeWsPingInterval); homeWsPingInterval = null }
  if (homeUserWs) {
    try {
      if (homeUserWs.readyState === WebSocket.OPEN || homeUserWs.readyState === WebSocket.CONNECTING) {
        homeUserWs.close()
      }
    } catch {
      // ignore
    }
    homeUserWs = null
  }
}

async function onAcceptInvite(invite) {
  try {
    await ensureActiveDeckId()
    const payload = {}
    if (activeDeckId.value) {
      payload.deck_id = activeDeckId.value
    }
    const res = await acceptFriendlyInvite(invite.invite_id, payload)
    const matchId = res?.match_id ?? res?.match?.id
    if (matchId) {
      try {
        window.sessionStorage.setItem(MATCH_SESSION_KEY, matchId)
      } catch {
        // ignore
      }
      router.push({ name: 'game' })
    } else {
      showToast('Инвайт принят, но match_id не получен')
    }
  } catch (e) {
    const msg = e?.response?.data?.message ?? e?.message ?? 'Не удалось принять приглашение'
    showToast(msg)
  }
}

async function checkRankAndUnlocks() {
  const r = profile.value?.rating ?? {}
  const trophies = typeof r.trophies === 'number' ? r.trophies : 0
  const league =
    r.league_name ?? r.league ?? r.rank ?? r.tier ?? null

  let prev = null
  try {
    prev = JSON.parse(window.localStorage.getItem('tt_prev_rating') || 'null')
  } catch {
    prev = null
  }

  const prevTrophies = prev?.trophies ?? 0
  const prevLeague = prev?.league ?? null

  if (prev) {
    if (league && prevLeague && league !== prevLeague) {
      const direction = trophies > prevTrophies ? 'повышен ранг' : 'понижен ранг'
      showToast(`Ранг ${direction}: ${prevLeague} → ${league}`)
    } else if (trophies !== prevTrophies) {
      let suppress = false
      try {
        suppress = window.sessionStorage.getItem(SUPPRESS_TROPHIES_TOAST_ONCE_KEY) === '1'
        if (suppress) window.sessionStorage.removeItem(SUPPRESS_TROPHIES_TOAST_ONCE_KEY)
      } catch {
        suppress = false
      }
      if (!suppress) {
        const diff = trophies - prevTrophies
        const sign = diff > 0 ? '+' : ''
        showToast(`Трофеи (MMR): ${prevTrophies} → ${trophies} (${sign}${diff})`)
      }
    }

    if (trophies > prevTrophies) {
      try {
        const raw = window.localStorage.getItem('tt_unlocked_cards') || '[]'
        const seen = new Set(JSON.parse(raw))
        const catalog = await fetchAllCards()
        const items = catalog?.items ?? catalog ?? []
        const newly = items.filter((c) => {
          const ut = typeof c.unlock_trophies === 'number' ? c.unlock_trophies : null
          return ut !== null && prevTrophies < ut && trophies >= ut && !seen.has(c.id)
        })
        if (newly.length) {
          newly.forEach((c) => seen.add(c.id))
          window.localStorage.setItem('tt_unlocked_cards', JSON.stringify(Array.from(seen)))
          const names = newly.slice(0, 3).map((c) => c.name).join(', ')
          const more = newly.length > 3 ? ` и ещё ${newly.length - 3}` : ''
          showToast(`Открыты новые карты: ${names}${more}`)
        }
      } catch {
        // ignore
      }
    }
  }

  try {
    window.localStorage.setItem(
      'tt_prev_rating',
      JSON.stringify({ trophies, league }),
    )
  } catch {
    // ignore
  }
}

async function checkActiveMatchAndRedirect() {
  let matchId = null
  try {
    matchId = window.sessionStorage.getItem(MATCH_SESSION_KEY)
  } catch {
    matchId = null
  }
  if (!matchId) {
    try {
      const active = await fetchActiveMatch()
      matchId = active?.match_id ?? null
    } catch {
      matchId = null
    }
  }
  if (matchId) {
    hasActiveMatch.value = true
    router.replace({ name: 'game' })
    return true
  }
  return false
}

let homeTutorialT
onMounted(async () => {
  await refreshProfile()
  if (await checkActiveMatchAndRedirect()) return
  flushPendingLobbyToasts()
  await checkRankAndUnlocks()
  connectHomeUserWs()
  if (tutorial.tutorialEnabled) {
    homeTutorialT = setTimeout(() => {
      tutorial.trigger('home_start')
      tutorial.trigger('home_battle_btn')
      tutorial.trigger('home_friends_btn')
    }, 800)
  }
})
onUnmounted(() => {
  if (homeTutorialT) clearTimeout(homeTutorialT)
  disconnectHomeUserWs()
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
