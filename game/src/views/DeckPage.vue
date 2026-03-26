<template>
  <div
    class="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-[#020617] via-[#020617] to-yellow-900/40 text-emerald-50 px-3 py-2 overflow-hidden"
  >
    <div class="pointer-events-none absolute -top-24 -left-10 h-52 w-52 rounded-full bg-yellow-400/22 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-emerald-400/18 blur-3xl" />

    <div class="relative z-10 mx-auto flex min-h-[calc(100vh-16px)] w-full max-w-lg flex-col gap-4 animate-page-in">
      <!-- заголовок и описание -->
      <header class="space-y-2">
        <h1 class="text-[24px] font-semibold leading-tight">
          Твоя колода
        </h1>
        <p class="text-xs text-emerald-100/80">
          Управляй активной пятёркой карт для боя. Ниже — активная рука и коллекция.
        </p>
      </header>

      <!-- выбор колоды -->
      <section class="rounded-[22px] border border-slate-700/70 bg-slate-900/70 px-4 py-3 space-y-2">
        <div class="flex items-center justify-between text-xs text-emerald-50/95">
          <span class="font-medium">
            Мои колоды
          </span>
          <span class="text-[11px] text-emerald-200/80">
            {{ decks.length }}/{{ MAX_DECKS }}
          </span>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="(deck, idx) in decks"
            :key="deck.id"
            type="button"
            class="px-3 py-1.5 rounded-full text-[11px] font-semibold border transition"
            :class="deck.id === activeDeckId
              ? 'bg-yellow-300 text-black border-yellow-300 shadow-[0_0_14px_rgba(250,204,21,0.6)]'
              : 'bg-black/40 text-emerald-100 border-slate-600 hover:bg-slate-800/80'"
            @click="onSelectDeck(deck)"
          >
            {{ deck.name || (idx === 0 ? 'Стартовая' : 'Без имени') }}
          </button>
          <button
            type="button"
            class="px-3 py-1.5 rounded-full text-[11px] font-semibold border border-emerald-400/80 text-emerald-100 bg-black/40 hover:bg-emerald-900/40 disabled:opacity-40 disabled:cursor-not-allowed"
            :disabled="decks.length >= MAX_DECKS || activeHand.length !== minHandSize"
            @click="onCreateDeckFromHand"
          >
            Новая из руки
          </button>
        </div>
        <p class="text-[10px] text-emerald-200/75">
          Активная колода используется в матчах. Можно создать до {{ MAX_DECKS }} колод.
        </p>
      </section>

      <!-- активная рука (5 карт) -->
      <section
        id="deck-hand-section"
        class="rounded-[22px] border border-yellow-300/70 bg-gradient-to-br from-yellow-300/20 via-yellow-900/40 to-black/90 px-4 py-4 space-y-3"
      >
        <div class="flex items-center justify-between text-xs text-emerald-50/95">
          <span class="font-medium">
            Активная рука
          </span>
          <span class="text-[11px] text-emerald-200/80">
            {{ handCardIds.filter(Boolean).length }} / 5 карт
          </span>
        </div>

        <!-- скелетон загрузки руки -->
        <div
          v-if="deckLoading"
          class="grid grid-cols-3 gap-3 sm:gap-4"
        >
          <div
            v-for="n in 5"
            :key="'hand-skel-' + n"
            class="col-span-1 min-h-[88px] sm:min-h-[110px] flex justify-center items-center"
          >
            <div class="aspect-[3/4] w-28 sm:w-36 md:w-40 rounded-2xl bg-slate-800/80 animate-pulse" />
          </div>
        </div>
        <div
          v-else
          class="grid grid-cols-3 gap-3 sm:gap-4"
        >
          <TransitionGroup
            name="hand-card"
            tag="div"
            class="contents"
          >
            <div
              v-for="(card, index) in handSlots"
              :key="card ? card.id : `empty-${index}`"
              class="col-span-1 group relative min-h-[88px] sm:min-h-[110px] flex justify-center items-center"
            >
              <div
                v-if="card"
                :class="[
                  'aspect-[3/4] w-28 sm:w-36 md:w-40 rounded-2xl border border-yellow-300/70 bg-black/70 shadow-[0_22px_40px_rgba(0,0,0,0.9)] overflow-hidden cursor-pointer transition-transform hover:scale-[1.02]',
                  replaceWithCardId && 'animate-shake',
                ]"
                @click="onHandClick(card)"
              >
                <span
                  v-if="card.element === 'fire' || card.element === 'water'"
                  class="absolute top-2 right-2 z-30 rounded-md bg-black/70 border border-yellow-300/40 px-2 py-1 text-[14px] leading-none"
                  :title="card.element"
                >
                  {{ card.element === 'fire' ? '🔥' : '💧' }}
                </span>
                <img
                  :src="card.imageUrl"
                  :alt="card.name"
                  class="h-full w-full object-cover"
                >
                <CardPowerDiamond
                  :top="card.top"
                  :right="card.right"
                  :bottom="card.bottom"
                  :left="card.left"
                  size="sm"
                />
              </div>
            </div>
          </TransitionGroup>
        </div>
      </section>

      <!-- коллекция -->
      <section
        class="flex-1 rounded-[22px] border border-yellow-300/60 bg-black/60 px-4 py-4 space-y-3"
      >
        <div class="flex items-center justify-between text-xs text-emerald-50/90">
          <span class="font-medium">
            Коллекция карт
          </span>
          <span class="text-[11px] text-emerald-200/90">
            {{ totalOwnedCards }} карт в коллекции
          </span>
        </div>

        <!-- скелетон загрузки коллекции -->
        <div
          v-if="deckLoading"
          class="grid grid-cols-2 gap-4 pb-20"
        >
          <div
            v-for="n in 6"
            :key="'coll-skel-' + n"
            class="aspect-[3/4] rounded-2xl bg-slate-800/80 animate-pulse"
          />
        </div>
        <div
          v-else
          class="grid grid-cols-2 gap-4 overflow-y-auto pb-20"
        >
          <button
            v-for="card in collectionCards"
            :key="card.id"
            type="button"
            class="group relative aspect-[3/4] rounded-2xl border bg-black/70 text-left overflow-hidden"
            :class="[
              card.state === 'locked'
                ? 'border-slate-700/80 opacity-50 cursor-not-allowed'
                : card.state === 'available'
                  ? 'border-emerald-500/70 opacity-80 cursor-not-allowed'
                  : 'border-yellow-300/80 cursor-pointer',
            ]"
            :disabled="card.state !== 'owned' || card.displayCount === 0"
            @click="card.state === 'owned' && card.displayCount > 0 && openCardModal('collection', card)"
          >
            <img
              :src="card.imageUrl"
              :alt="card.name"
              class="h-full w-full object-cover"
            >
            <span
              v-if="card.element === 'fire' || card.element === 'water'"
              class="absolute top-2 z-30 rounded-md bg-black/70 border border-yellow-300/40 px-2 py-1 text-[14px] leading-none"
              :class="'right-8'"
              :title="card.element"
            >
              {{ card.element === 'fire' ? '🔥' : '💧' }}
            </span>
            <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <span
              class="absolute top-1 left-1 right-1 flex justify-center"
            >
              <span
                class="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold text-center bg-black/80 text-emerald-200 shadow"
              >
                {{ card.rarityLabel }}
              </span>
            </span>
            <div
              class="absolute top-1 right-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold"
              :class="card.displayCount === 0 ? 'bg-red-500/90 text-white' : 'bg-black/70 text-emerald-100'"
            >
              x{{ card.displayCount }}
            </div>
            <CardPowerDiamond
              :top="card.top"
              :right="card.right"
              :bottom="card.bottom"
              :left="card.left"
              size="sm"
            />
            <div
              v-if="card.state === 'locked'"
              class="absolute bottom-1 left-1 right-1 text-[9px] text-emerald-200/80 bg-black/70 rounded-full px-1.5 py-0.5 text-center"
            >
              Откроется с {{ card.unlock_trophies }} трофеев
            </div>
          </button>
        </div>
      </section>

      <!-- модалка карты -->
      <div
        v-if="selectedCard"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
        @click.self="closeCardModal"
      >
        <div class="w-full max-w-md rounded-3xl bg-[#020617]/98 border border-yellow-300/70 shadow-[0_24px_60px_rgba(0,0,0,0.9)] p-6 space-y-5">
          <div class="flex items-start justify-between gap-4">
            <h2 class="text-xl font-semibold">
              {{ selectedCard.name }}
            </h2>
            <button
              type="button"
              class="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-yellow-300/90 text-black hover:bg-yellow-200"
              @click="closeCardModal"
            >
              ✕
            </button>
          </div>

          <div class="flex justify-center">
            <div
              class="relative aspect-[3/4] w-44 rounded-2xl border border-yellow-300/70 overflow-hidden bg-black/70"
              :class="isDisenchanting ? 'animate-disenchant' : ''"
            >
              <img
                :src="selectedCard.imageUrl"
                :alt="selectedCard.name"
                class="h-full w-full object-cover"
              >
              <CardPowerDiamond
                :top="selectedCard.top"
                :right="selectedCard.right"
                :bottom="selectedCard.bottom"
                :left="selectedCard.left"
                size="lg"
              />
            </div>
          </div>

          <p class="text-sm text-emerald-200/90">
            {{ selectedCard.description }}
          </p>

          <div class="space-y-3">
            <div v-if="selectedSource === 'hand'">
              <button
                type="button"
                class="w-full rounded-2xl bg-red-500/90 text-xs font-semibold text-white py-2"
                @click="removeFromHand(selectedCard.id)"
              >
                Убрать из руки
              </button>
            </div>

            <div v-else>
              <button
                type="button"
                class="w-full rounded-2xl text-xs font-semibold py-2"
                :class="selectedCard && selectedCard.state === 'owned' && selectedCardDisplayCount > 0
                  ? 'bg-yellow-300 text-black'
                  : 'bg-slate-800/80 text-slate-300/80 cursor-not-allowed'"
                @click="activeHand.length < minHandSize ? addToHand(selectedCard.id) : startReplaceWith(selectedCard)"
                :disabled="!(selectedCard && selectedCard.state === 'owned' && selectedCardDisplayCount > 0)"
              >
                {{ activeHand.length < minHandSize ? 'Добавить в руку' : 'Заменить карту в руке' }}
              </button>
            </div>

            <div v-if="selectedSource === 'collection'" class="pt-1">
              <button
                type="button"
                class="w-full rounded-2xl text-xs font-semibold py-2 border"
                :class="canDisenchantSelected
                  ? 'bg-emerald-700/90 text-emerald-50 border-emerald-400/80'
                  : 'bg-slate-800/80 text-slate-300/70 border-slate-600/80 cursor-not-allowed'"
                @click="disenchantSelected"
                :disabled="!canDisenchantSelected"
              >
                Разобрать на осколки
              </button>
              <p
                v-if="disenchantReason"
                class="mt-1 text-[10px] text-emerald-200/75"
              >
                {{ disenchantReason }}
              </p>
            </div>

            <p
              v-if="activeHand.length < minHandSize"
              class="text-[10px] text-emerald-200/80"
            >
              В бою должно быть 5 карт. Сейчас: {{ activeHand.length }}.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import mockCardImage from '@/assets/img.png'
import CardPowerDiamond from '@/components/CardPowerDiamond.vue'
import { fetchCurrentUserProfile, getCurrentUserActiveDeckCached, getCurrentUserCardsCached, invalidateDeckAndCardsCache, setMyActiveDeck } from '@/api/users'
import { fetchMyDecks, createDeck, updateDeckCards } from '@/api/decks'
import { fetchAllCards, disenchantCard } from '@/api/cards'
import { useTutorialManager } from '@/tutorial/TutorialManager.js'
import { showToast } from '@/utils/toast'

const tutorial = useTutorialManager()
const allCards = ref([])
const totalOwnedCards = ref(0)
const playerTrophies = ref(0)

const rarityLabel = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' }

// ID карт в руке (5 слотов, null = пусто) — единственный источник правды для руки
const handCardIds = ref([
  null, null, null, null, null,
])

const getCardById = (id) => allCards.value.find((c) => c.id === id)

const rarityOrder = {
  legendary: 3,
  epic: 2,
  rare: 1,
  common: 0,
}

// Карты в руке — реактивно по handCardIds
const activeHand = computed(() =>
  handCardIds.value
    .filter(Boolean)
    .map((id) => getCardById(id))
    .filter(Boolean)
    .map((card) => ({ ...card, rarityLabel: rarityLabel[card.rarity] ?? 'C' })),
)

// Коллекция: количество строго с бэка (ownedCount), в отображении минус сколько этой карты уже в руке.
// Сортировка:
// 1) Открытые карты (displayCount > 0): сначала более редкие, внутри редкости — где больше копий.
// 2) Закрытые карты (displayCount === 0): по возрастанию порога открытия (unlock_trophies).
const collectionCards = computed(() => {
  const handIds = handCardIds.value.filter(Boolean)
  const countInHand = (id) => handIds.filter((hid) => hid === id).length
  const enriched = allCards.value.map((card) => {
    const inHand = countInHand(card.id)
    const displayCount = Math.max(0, (card.ownedCount ?? 0) - inHand)
    return {
      ...card,
      rarityLabel: rarityLabel[card.rarity] ?? 'C',
      displayCount,
    }
  })
  const owned = enriched.filter((c) => c.displayCount > 0)
  const locked = enriched.filter((c) => c.displayCount === 0)

  owned.sort((a, b) => {
    const ra = rarityOrder[a.rarity] ?? 0
    const rb = rarityOrder[b.rarity] ?? 0
    if (ra !== rb) return rb - ra
    const ca = a.displayCount ?? 0
    const cb = b.displayCount ?? 0
    if (ca !== cb) return cb - ca
    return String(a.name ?? '').localeCompare(String(b.name ?? ''))
  })

  locked.sort((a, b) => {
    const ua = a.unlock_trophies ?? 0
    const ub = b.unlock_trophies ?? 0
    if (ua !== ub) return ua - ub
    const ra = rarityOrder[a.rarity] ?? 0
    const rb = rarityOrder[b.rarity] ?? 0
    if (ra !== rb) return rb - ra
    return String(a.name ?? '').localeCompare(String(b.name ?? ''))
  })

  return [...owned, ...locked]
})

// Две строки слева направо: 3 карты сверху, 2 снизу
const handSlots = computed(() => {
  const ids = handCardIds.value
  return ids.map((id) => (id ? getCardById(id) : null))
})

const draggingSource = ref(null)
const draggingCardId = ref(null)
const selectedCard = ref(null)
const selectedSource = ref(null)
const minHandSize = 5
const MAX_DECKS = 5
const decks = ref([])
const activeDeckId = ref(null)
const userId = ref(null)
const replaceWithCardId = ref(null)
const isDisenchanting = ref(false)
const deckLoading = ref(true)

function onCardPointerDown(source, cardId, event) {
  draggingSource.value = source
  draggingCardId.value = cardId
  // Здесь позже добавим полноценное перетаскивание (drag & drop)
  // между коллекцией и рукой с синхронизацией на бэке.
  event.preventDefault()
}

function onHandClick(card) {
  if (!card) return
  if (replaceWithCardId.value) {
    const slotIdx = handCardIds.value.indexOf(card.id)
    if (slotIdx !== -1) {
      handCardIds.value = handCardIds.value.map((id, i) =>
        i === slotIdx ? replaceWithCardId.value : id,
      )
      replaceWithCardId.value = null
      syncHandWithBackend()
    }
  } else {
    openCardModal('hand', card)
  }
}

function openCardModal(source, card) {
  selectedSource.value = source
  const fromStore = allCards.value.find((c) => c.id === card.id) ?? card
  selectedCard.value = fromStore
  if (source === 'collection') tutorial.trigger('deck_cards')
  if (source === 'hand') tutorial.trigger('deck_hand')
}

function closeCardModal() {
  selectedCard.value = null
  selectedSource.value = null
}

async function syncHandWithBackend() {
  if (!activeDeckId.value) return
  const cardIds = handCardIds.value.filter(Boolean)
  if (cardIds.length < minHandSize) return
  try {
    await updateDeckCards(activeDeckId.value, cardIds)
    invalidateDeckAndCardsCache()
    await reloadDeckAndInventory()
  } catch (e) {
    console.error('Не удалось обновить колоду на бэке', e)
  }
}

function removeFromHand(cardId) {
  const idx = handCardIds.value.indexOf(cardId)
  if (idx === -1) return
  handCardIds.value = handCardIds.value.map((id, i) => (i === idx ? null : id))
  closeCardModal()
  syncHandWithBackend()
}

function scrollToHand() {
  try {
    const el = document.getElementById('deck-hand-section')
    if (el) {
      const rect = el.getBoundingClientRect()
      const top = rect.top + window.scrollY - 8
      window.scrollTo({ top, behavior: 'smooth' })
    }
  } catch {
    // ignore
  }
}

function addToHand(cardId) {
  if (activeHand.value.length >= minHandSize) return
  const firstNull = handCardIds.value.findIndex((id) => !id)
  if (firstNull === -1) return
  handCardIds.value = handCardIds.value.map((id, i) => (i === firstNull ? cardId : id))
  closeCardModal()
  syncHandWithBackend()
  scrollToHand()
}

function startReplaceWith(card) {
  replaceWithCardId.value = card.id
  closeCardModal()
  scrollToHand()
}

// В модалке для карты из коллекции: сколько остаётся «не в руке» (для кнопки «Добавить в руку»).
const selectedCardDisplayCount = computed(() => {
  const card = selectedCard.value
  if (!card) return 0
  const handIds = handCardIds.value.filter(Boolean)
  const inHand = handIds.filter((id) => id === card.id).length
  return Math.max(0, (card.ownedCount ?? 0) - inHand)
})

const canDisenchantSelected = computed(() => {
  if (!selectedCard.value) return false
  if (selectedSource.value !== 'collection') return false
  if (!selectedCard.value.instanceIds || selectedCard.value.instanceIds.length === 0) return false
  const owned = selectedCard.value.ownedCount ?? 0
  if (totalOwnedCards.value <= 5) return false
  const cardId = selectedCard.value.id
  if (cardId && Array.isArray(decks.value) && decks.value.length > 0) {
    const totalOwned = owned
    let maxUsage = 0
    decks.value.forEach((deck) => {
      const cards = deck.cards ?? []
      const uses = cards.filter((c) => (c.id ?? c.card_id) === cardId).length
      if (uses > maxUsage) maxUsage = uses
    })
    if (maxUsage > 0 && totalOwned - 1 < maxUsage) return false
  }
  return !isDisenchanting.value
})

const disenchantReason = computed(() => {
  if (!selectedCard.value) return ''
  if (selectedSource.value !== 'collection') return 'Разбирать можно только карты из коллекции.'
  if (!selectedCard.value.instanceIds || selectedCard.value.instanceIds.length === 0) {
    return 'Нет доступных копий этой карты для разборки.'
  }
  if (totalOwnedCards.value <= 5) {
    return 'В коллекции должно оставаться минимум 5 карт для колоды.'
  }
  const owned = selectedCard.value.ownedCount ?? 0
  const cardId = selectedCard.value.id
  if (cardId && Array.isArray(decks.value) && decks.value.length > 0) {
    const totalOwned = owned
    let maxUsage = 0
    decks.value.forEach((deck) => {
      const cards = deck.cards ?? []
      const uses = cards.filter((c) => (c.id ?? c.card_id) === cardId).length
      if (uses > maxUsage) maxUsage = uses
    })
    if (maxUsage > 0 && totalOwned - 1 < maxUsage) {
      return 'Нельзя разобрать: после этого хотя бы одну из сохранённых колод нельзя будет собрать.'
    }
  }
  return ''
})

async function disenchantSelected() {
  if (!selectedCard.value) return
  if (selectedSource.value !== 'collection') {
    showToast('Разбирать можно только карты из коллекции')
    return
  }
  if (!selectedCard.value.instanceIds || selectedCard.value.instanceIds.length === 0) return
  const owned = selectedCard.value.ownedCount ?? 0
  if (totalOwnedCards.value <= 5) return
  try {
    isDisenchanting.value = true
    const instanceId = selectedCard.value.instanceIds[0]
    const data = await disenchantCard(instanceId)
    const earned = data?.shards_earned ?? data?.shards ?? 0
    const totalShards = data?.shards_total
    const msg = earned > 0
      ? (totalShards != null
        ? `Разборка: +${earned} осколков (всего ${totalShards})`
        : `Разборка: +${earned} осколков`)
      : 'Карта разобрана.'
    import('@/utils/toast').then(({ showToast }) => {
      showToast(msg)
    })
    invalidateDeckAndCardsCache()
    await reloadDeckAndInventory()
    setTimeout(() => {
      isDisenchanting.value = false
      closeCardModal()
    }, 1200)
  } catch (e) {
    console.error('Не удалось разобрать карту', e)
    isDisenchanting.value = false
  }
}

async function reloadDeckAndInventory() {
  if (!userId.value) return
  // всегда сбрасываем кэш, чтобы после смены активной деки и операций с картами всё подтянуть заново
  invalidateDeckAndCardsCache()
  const [decksRes, deck, inventory, catalog] = await Promise.all([
    fetchMyDecks().catch(() => []),
    getCurrentUserActiveDeckCached(),
    getCurrentUserCardsCached(),
    fetchAllCards(),
  ])

  const freshDecks = Array.isArray(decksRes) ? decksRes : (decksRes?.items ?? [])
  if (!Array.isArray(decks.value) || decks.value.length === 0) {
    // первый загруз — просто берём порядок с бэка
    decks.value = freshDecks
  } else {
    // сохраняем клиентский порядок: обновляем данные по id, новые деки добавляем в конец
    const byId = new Map(freshDecks.map((d) => [d.id, d]))
    const next = []
    decks.value.forEach((old) => {
      const updated = byId.get(old.id)
      if (updated) {
        next.push(updated)
        byId.delete(old.id)
      }
    })
    // оставшиеся — новые колоды, порядок как прислал бэк
    byId.forEach((d) => next.push(d))
    decks.value = next
  }
  activeDeckId.value = deck?.id ?? null

  const deckCardIds = (deck?.cards ?? []).map((c) => c.id)

  const inventoryItems = inventory.items ?? []
  const byCardId = new Map()
  let totalFromItems = 0

  inventoryItems.forEach((pc) => {
    const base = pc.card ?? pc
    const id = base?.id
    if (!id) return
    totalFromItems += 1
    const existing = byCardId.get(id) ?? {
      base,
      ownedCount: 0,
      instanceIds: [],
    }
    existing.ownedCount += 1
    if (pc.instance_id != null) existing.instanceIds.push(pc.instance_id)
    byCardId.set(id, existing)
  })

  // Количество карт = число реально загруженных инстансов (каждый item — одна карта в коллекции)
  totalOwnedCards.value = totalFromItems

  const allBaseCards = catalog.items ?? catalog ?? []
  allCards.value = allBaseCards.map((base) => {
    const id = base.id
    const meta = byCardId.get(id)
    const ownedCount = meta?.ownedCount ?? 0
    const instanceIds = meta?.instanceIds ?? []
    const requiredTrophies = base.unlock_trophies ?? 0
    let state = 'locked'
    if (ownedCount > 0) state = 'owned'
    else if (playerTrophies.value >= requiredTrophies) state = 'available'
    // если нет картинки с бэка — генерируем стабильный аватар по id
    const imageUrl = base.image_url
      ?? `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(id)}&radius=24`

    return {
      id,
      name: base.name,
      rarity: base.rarity,
      top: base.top,
      right: base.right,
      bottom: base.bottom,
      left: base.left,
      element: base.element ?? null,
      description: base.description ?? '',
      unlock_trophies: requiredTrophies,
      imageUrl,
      ownedCount,
      instanceIds,
      state,
    }
  })

  handCardIds.value = deckCardIds
}

async function onSelectDeck(deck) {
  if (!deck?.id || deck.id === activeDeckId.value) return
  try {
    deckLoading.value = true
    await setMyActiveDeck(deck.id)
    showToast(`Активная колода: ${deck.name || deck.id}`)
    await reloadDeckAndInventory()
  } catch (e) {
    console.error('Не удалось сделать колоду активной', e)
    showToast('Не удалось сделать колоду активной')
  } finally {
    deckLoading.value = false
  }
}

async function onCreateDeckFromHand() {
  const cardIds = handCardIds.value.filter(Boolean)
  if (cardIds.length !== minHandSize) {
    showToast('В колоде должно быть ровно 5 карт')
    return
  }
  if (decks.value.length >= MAX_DECKS) {
    showToast(`Можно создать не больше ${MAX_DECKS} колод`)
    return
  }
  try {
    deckLoading.value = true
    // Ищем свободный номер колоды, чтобы не было двух "Колода 2" и т.п.
    const usedNumbers = new Set()
    decks.value.forEach((d, idx) => {
      const m = String(d.name || '').match(/Колода\s+(\d+)/i)
      if (m && m[1]) {
        const n = Number(m[1])
        if (Number.isInteger(n)) usedNumbers.add(n)
      } else if (idx === 0) {
        // первую безымянную воспринимаем как "стартовую" (1)
        usedNumbers.add(1)
      }
    })
    let nextNum = 2
    while (nextNum <= MAX_DECKS && usedNumbers.has(nextNum)) {
      nextNum++
    }
    const name = nextNum <= MAX_DECKS ? `Колода ${nextNum}` : `Колода ${decks.value.length + 1}`
    const deck = await createDeck(name, cardIds)
    await setMyActiveDeck(deck.id)
    showToast(`Создана и выбрана колода «${deck.name || name}»`)
    await reloadDeckAndInventory()
  } catch (e) {
    console.error('Не удалось создать колоду', e)
    showToast('Не удалось создать колоду')
  } finally {
    deckLoading.value = false
  }
}

onMounted(async () => {
  try {
    deckLoading.value = true
    const profile = await fetchCurrentUserProfile()
    userId.value = profile.user.id
    playerTrophies.value = profile.rating?.trophies ?? 0

    if (!userId.value) return

    await reloadDeckAndInventory()
    if (tutorial.tutorialEnabled) setTimeout(() => tutorial.trigger('deck_intro'), 500)
  } catch (e) {
    console.warn('Работаем в mock-режиме для колоды', e)
  } finally {
    deckLoading.value = false
  }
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

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  15% { transform: translateX(-3px) rotate(-1deg); }
  45% { transform: translateX(3px) rotate(1deg); }
  75% { transform: translateX(-2px) rotate(-0.5deg); }
}
.animate-shake {
  animation: shake 0.5s ease-in-out infinite;
}

/* переход: карта вылетает / влетает */
.hand-card-move {
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.hand-card-enter-active {
  transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.hand-card-leave-active {
  transition: all 0.25s ease-out;
  position: absolute;
}
.hand-card-enter-from {
  opacity: 0;
  transform: scale(0.6) translateY(-20px);
}
.hand-card-leave-to {
  opacity: 0;
  transform: scale(0.85);
}

@keyframes disenchant {
  0% {
    opacity: 1;
    transform: scale(1);
    box-shadow: 0 0 0 rgba(250, 204, 21, 0);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.08);
    box-shadow: 0 0 24px rgba(250, 204, 21, 0.8);
  }
  100% {
    opacity: 0;
    transform: scale(0.8);
    box-shadow: 0 0 0 rgba(250, 204, 21, 0);
  }
}
.animate-disenchant {
  animation: disenchant 0.35s ease-in-out forwards;
}
</style>

