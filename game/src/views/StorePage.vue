<template>
  <div
    class="relative min-h-screen flex items-center justify-center bg-gradient-to-b from-[#020617] via-[#020617] to-yellow-900/40 text-emerald-50 px-3 py-2 overflow-hidden"
  >
    <div class="pointer-events-none absolute -top-24 -left-10 h-52 w-52 rounded-full bg-yellow-400/22 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-emerald-400/18 blur-3xl" />

    <div class="relative z-10 mx-auto flex min-h-[calc(100vh-16px)] w-full max-w-lg flex-col gap-4 animate-page-in">
      <header class="space-y-2">
        <h1 class="text-[24px] font-semibold leading-tight">
          Магазин
        </h1>
        <p class="text-xs text-emerald-100/80">
          Украшения и бустерпаки за осколки.
        </p>
      </header>

      <!-- кошелёк -->
      <section class="flex items-center justify-between rounded-2xl border border-yellow-300/50 bg-gradient-to-r from-yellow-300/15 via-amber-300/10 to-transparent px-4 py-3 shrink-0">
        <div class="space-y-0.5">
          <p class="text-[11px] uppercase tracking-[0.18em] text-yellow-200/90">
            Баланс
          </p>
          <p class="text-base font-semibold text-yellow-100">
            {{ wallet.shards }} осколков
          </p>
        </div>
        <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/70 border border-yellow-300/70 text-xs">
          ⬡
        </span>
      </section>

      <!-- табы -->
      <div class="flex gap-1 rounded-xl border border-yellow-300/50 bg-black/40 p-1 shrink-0">
        <button
          type="button"
          class="flex-1 rounded-lg px-3 py-2 text-[12px] font-medium transition"
          :class="activeTab === 'decor' ? 'bg-yellow-300/90 text-black' : 'text-emerald-100/80 hover:bg-yellow-300/20'"
          @click="activeTab = 'decor'"
        >
          Украшения
        </button>
        <button
          type="button"
          class="flex-1 rounded-lg px-3 py-2 text-[12px] font-medium transition"
          :class="activeTab === 'boosters' ? 'bg-yellow-300/90 text-black' : 'text-emerald-100/80 hover:bg-yellow-300/20'"
          @click="activeTab = 'boosters'"
        >
          Бустерпаки
        </button>
      </div>

      <!-- контент по табу -->
      <section
        class="flex-1 rounded-[26px] border border-yellow-300/70 bg-black/60 px-3.5 py-3 overflow-y-auto pb-24 min-h-0"
      >
        <!-- Скелетон загрузки -->
        <div
          v-if="loadingStore"
          class="space-y-4 animate-pulse"
        >
          <div class="h-3 w-24 rounded bg-slate-800/80" />
          <div class="grid grid-cols-1 gap-3">
            <div
              v-for="n in 3"
              :key="`decor-skeleton-${n}`"
              class="rounded-2xl border border-slate-700/80 bg-slate-900/80 px-3.5 py-3.5 space-y-3"
            >
              <div class="flex gap-3">
                <div class="w-20 h-16 rounded-xl bg-slate-800/80" />
                <div class="flex-1 space-y-2">
                  <div class="h-3 w-28 rounded bg-slate-800/80" />
                  <div class="h-3 w-40 rounded bg-slate-800/70" />
                  <div class="h-3 w-32 rounded bg-slate-800/60" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Украшения -->
        <div v-else-if="activeTab === 'decor'" class="flex flex-col gap-5">
          <div
            v-if="decorations.length === 0"
            class="flex items-center justify-center py-12 text-center text-[12px] text-emerald-100/80"
          >
            Нет украшений в витрине.
          </div>
          <article
            v-for="(item, index) in decorations"
            :key="item.id"
            class="rounded-2xl border border-yellow-300/80 bg-gradient-to-br from-yellow-300/18 via-yellow-300/6 to-slate-950 px-3.5 py-3.5 shadow-[0_0_26px_rgba(250,204,21,0.25)] space-y-3"
          >
            <div class="flex gap-3">
              <div class="w-20 sm:w-24 shrink-0">
                <div class="aspect-square w-full overflow-hidden rounded-xl border border-emerald-500/60 bg-slate-900/80">
                  <StoreItemPreview :item="item" :index="index" />
                </div>
              </div>
              <div class="flex-1 min-w-0 space-y-1">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <p class="text-[10px] uppercase tracking-wider text-emerald-400/85">
                      {{ typeLabel(item.type) }}
                    </p>
                    <h2 class="text-[13px] font-semibold leading-snug truncate">
                      {{ item.title }}
                    </h2>
                  </div>
                  <span
                    v-if="itemEquipped(item)"
                    class="shrink-0 rounded-full bg-yellow-300/90 px-2 py-0.5 text-[10px] font-semibold text-black"
                  >
                    Выбрано
                  </span>
                  <span
                    v-else-if="item.isFree"
                    class="shrink-0 rounded-full border border-emerald-400/60 px-2 py-0.5 text-[10px] text-emerald-200"
                  >
                    Бесплатно
                  </span>
                </div>
                <p class="text-[11px] text-emerald-100/85 line-clamp-2">
                  {{ item.description || '—' }}
                </p>
                <div
                  v-if="!item.isFree"
                  class="inline-flex items-center gap-1 rounded-full border border-yellow-300/70 bg-yellow-300/10 px-2 py-0.5 text-[11px] text-yellow-100"
                >
                  <span class="text-xs">⬡</span>
                  <span>{{ item.price_shards }}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between gap-2">
              <p class="text-[10px] text-emerald-200/80 flex-1 truncate">
                {{ helperText(item) }}
              </p>
              <template v-if="item.type !== 'booster'">
                <button
                  v-if="!item.owned"
                  type="button"
                  class="shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition"
                  :class="canAfford(item)
                    ? 'bg-yellow-300 text-black active:scale-[0.97]'
                    : 'bg-emerald-900/80 text-emerald-300/70 cursor-not-allowed'"
                  :disabled="!canAfford(item)"
                  @click="buy(item)"
                >
                  {{ item.isFree ? 'Получить' : (canAfford(item) ? 'Купить' : 'Мало осколков') }}
                </button>
                <template v-else>
                  <button
                    v-if="slotForItem(item)"
                    type="button"
                    class="shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition"
                    :class="itemEquipped(item)
                      ? 'bg-emerald-900/90 border border-emerald-500/80 text-emerald-100 cursor-default'
                      : 'bg-emerald-600/90 text-emerald-50 active:scale-[0.97]'"
                    :disabled="itemEquipped(item)"
                    @click="equip(item)"
                  >
                    {{ itemEquipped(item) ? 'Используется' : 'Выбрать' }}
                  </button>
                  <span
                    v-else
                    class="shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-semibold bg-emerald-900/90 border border-emerald-500/80 text-emerald-100"
                  >
                    В инвентаре
                  </span>
                </template>
              </template>
            </div>
          </article>
        </div>

        <!-- Бустерпаки -->
        <div v-else class="flex flex-col gap-5">
          <div
            v-if="boosters.length === 0"
            class="flex items-center justify-center py-12 text-center text-[12px] text-emerald-100/80"
          >
            Бустеры появятся позже.
          </div>
          <article
            v-for="item in boosters"
            :key="item.id"
            class="rounded-2xl border border-amber-400/60 bg-gradient-to-br from-amber-500/15 via-yellow-900/20 to-slate-950 px-3.5 py-4 shadow-[0_0_26px_rgba(251,191,36,0.2)] space-y-3"
            :class="boosterCardClass(item.id)"
          >
            <div class="flex gap-3.5">
              <div
                class="w-16 h-16 shrink-0 rounded-xl border border-amber-400/70 flex items-center justify-center bg-gradient-to-br from-amber-500/40 to-amber-900/60"
                :class="openingBoosterId === item.id ? 'animate-booster-open' : ''"
              >
                <span class="text-2xl">📦</span>
              </div>
              <div class="flex-1 min-w-0">
                <h2 class="text-[13px] font-semibold text-yellow-100">
                  {{ item.title }}
                </h2>
                <!-- стикеры с шансами редкостей -->
                <div
                  v-if="item.payload?.rarity_pool"
                  class="mt-1.5 flex flex-wrap gap-1 text-[9px]"
                >
                  <span
                    v-for="(pct, r) in item.payload.rarity_pool"
                    :key="r"
                    class="rounded px-1.5 py-0.5 border border-amber-400/40 bg-amber-500/10 text-amber-200"
                  >
                    {{ rarityLabel(r) }} {{ Math.round((pct ?? 0) * 100) }}%
                  </span>
                </div>
                <div class="mt-2 inline-flex items-center gap-1 rounded-full border border-yellow-300/70 bg-yellow-300/10 px-2.5 py-0.5 text-[11px] text-yellow-100">
                  <span class="text-xs">⬡</span>
                  <span>{{ item.price_shards }} осколков</span>
                </div>
              </div>
            </div>
            <div class="flex items-center justify-between gap-2 flex-wrap pt-1">
              <p v-if="openError && openingBoosterId === item.id" class="text-[11px] text-red-300 w-full">
                {{ openError }}
              </p>
              <div class="flex gap-2">
                <button
                  type="button"
                  class="shrink-0 rounded-xl px-4 py-2 text-[12px] font-semibold transition"
                  :class="canAfford(item) && !openingBoosterId
                    ? 'bg-amber-400 text-black hover:bg-amber-300 active:scale-[0.97]'
                    : 'bg-slate-700/80 text-slate-400 cursor-not-allowed'"
                  :disabled="!canAfford(item) || !!openingBoosterId"
                  @click="openBoosterClick(item)"
                >
                  {{ openingBoosterId === item.id && !openResultMulti ? 'Открываем...' : (canAfford(item) ? 'Открыть' : 'Мало осколков') }}
                </button>
                <button
                  type="button"
                  class="shrink-0 rounded-xl px-3 py-2 text-[11px] font-semibold transition"
                  :class="canAffordN(item, 5) && !openingBoosterId
                    ? 'bg-amber-500/90 text-black hover:bg-amber-400 active:scale-[0.97]'
                    : 'bg-slate-700/80 text-slate-400 cursor-not-allowed'"
                  :disabled="!canAffordN(item, 5) || !!openingBoosterId"
                  @click="openBoosterClickX5(item)"
                >
                  {{ openingBoosterId === item.id && openResultMulti ? 'Открываем x5...' : (canAffordN(item, 5) ? 'Открыть x5' : 'Мало осколков') }}
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- Оверлей открытия бустера: анимация + карта -->
      <Teleport to="body">
        <Transition name="booster-overlay">
          <div
            v-if="openResult !== null || openingBoosterId"
            class="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
            @click.self="!openingBoosterId && closeBoosterResult()"
          >
            <div class="w-full max-w-sm rounded-3xl border border-amber-400/60 bg-gradient-to-br from-slate-900 to-slate-950 shadow-2xl overflow-hidden">
              <!-- фаза открытия -->
              <div
                v-if="!openResult"
                class="py-12 px-6 flex flex-col items-center justify-center gap-4"
              >
                <div class="w-24 h-24 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-amber-500/50 to-amber-900 flex items-center justify-center animate-booster-open">
                  <span class="text-4xl">📦</span>
                </div>
                <p class="text-[14px] font-medium text-yellow-100">
                  {{ openResultMulti ? 'Открываем 5 бустеров...' : 'Открываем бустер...' }}
                </p>
              </div>
              <!-- показ одной карты -->
              <div
                v-else-if="openResult?.card && !openResult?.cards"
                class="py-8 px-6 flex flex-col items-center gap-5"
              >
                <p class="text-[12px] uppercase tracking-wider text-amber-200/90">Выпала карта</p>
                <div
                  class="relative aspect-[3/4] w-full max-w-[200px] rounded-xl border-2 border-amber-400/70 overflow-hidden bg-slate-900 shadow-[0_0_30px_rgba(251,191,36,0.3)] animate-card-reveal"
                  :class="rarityBorderClass(openResult.card.rarity)"
                >
                  <span
                    v-if="openResult.card.element === 'fire' || openResult.card.element === 'water'"
                    class="absolute top-1 right-1 z-30 rounded-md bg-black/70 border border-yellow-300/40 px-2 py-1 text-[14px] leading-none"
                    :title="openResult.card.element"
                  >
                    {{ openResult.card.element === 'fire' ? '🔥' : '💧' }}
                  </span>
                  <img
                    v-if="getCardImageUrl(openResult.card)"
                    :src="getCardImageUrl(openResult.card)"
                    :alt="openResult.card.name"
                    class="absolute inset-0 w-full h-full object-cover"
                  >
                  <div
                    v-else
                    class="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-700 to-slate-900 text-4xl"
                  >
                    🃏
                  </div>
                  <CardPowerDiamond
                    :top="openResult.card.top"
                    :right="openResult.card.right"
                    :bottom="openResult.card.bottom"
                    :left="openResult.card.left"
                    size="lg"
                  />
                  <span
                    class="absolute bottom-0 left-0 right-0 py-1.5 px-2 text-center text-[11px] font-medium bg-black/80 text-yellow-100"
                  >
                    {{ openResult.card.name }}
                  </span>
                  <span
                    class="absolute top-1 right-1 rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase"
                    :class="rarityBadgeClass(openResult.card.rarity)"
                  >
                    {{ rarityLabel(openResult.card.rarity) }}
                  </span>
                  <span
                    v-if="openResult.is_new"
                    class="absolute top-1 left-1 rounded px-2 py-0.5 text-[9px] font-bold bg-emerald-500 text-black shadow-lg"
                  >
                    Новая в коллекции
                  </span>
                </div>
                <p class="text-[12px] text-emerald-200/90">Добавлено в коллекцию</p>
                <p class="text-[10px] text-emerald-100/70">
                  Осколков осталось: {{ openResult?.shards_remaining ?? wallet.shards }}
                </p>
                <button
                  type="button"
                  class="mt-2 w-full rounded-xl bg-amber-400 py-2.5 text-[13px] font-semibold text-black hover:bg-amber-300 transition"
                  @click="closeBoosterResult"
                >
                  Закрыть
                </button>
              </div>
              <!-- показ 5 карт -->
              <div
                v-else-if="openResult?.cards?.length"
                class="py-6 px-4 flex flex-col items-center gap-4 max-h-[90vh] overflow-y-auto"
              >
                <p class="text-[12px] uppercase tracking-wider text-amber-200/90">Выпало 5 карт</p>
                <div class="grid grid-cols-5 gap-2 w-full">
                  <div
                    v-for="(entry, idx) in openResult.cards"
                    :key="idx"
                    class="relative aspect-[3/4] rounded-xl border-2 overflow-hidden bg-slate-900 shadow-lg"
                    :class="[rarityBorderClass(entry.card?.rarity), 'animate-card-reveal']"
                    :style="{ animationDelay: `${idx * 0.1}s` }"
                  >
                    <span
                      v-if="entry.card?.element === 'fire' || entry.card?.element === 'water'"
                      class="absolute top-1 right-1 z-30 rounded-md bg-black/70 border border-yellow-300/40 px-1.5 py-0.5 text-[12px] leading-none"
                      :title="entry.card.element"
                    >
                      {{ entry.card.element === 'fire' ? '🔥' : '💧' }}
                    </span>
                    <img
                      v-if="getCardImageUrl(entry.card)"
                      :src="getCardImageUrl(entry.card)"
                      :alt="entry.card?.name"
                      class="absolute inset-0 w-full h-full object-cover"
                    >
                    <div
                      v-else
                      class="absolute inset-0 flex items-center justify-center bg-slate-800 text-2xl"
                    >
                      🃏
                    </div>
                    <CardPowerDiamond
                      v-if="entry.card"
                      :top="entry.card.top"
                      :right="entry.card.right"
                      :bottom="entry.card.bottom"
                      :left="entry.card.left"
                      size="sm"
                    />
                    <span
                      class="absolute bottom-0 left-0 right-0 py-0.5 px-1 text-[8px] text-center font-medium bg-black/90 text-yellow-100 truncate"
                    >
                      {{ entry.card?.name ?? '—' }}
                    </span>
                    <span
                      v-if="entry.is_new"
                      class="absolute top-0 left-0 right-0 py-0.5 text-[7px] text-center font-bold bg-emerald-500 text-black"
                    >
                      Новая
                    </span>
                  </div>
                </div>
                <p class="text-[12px] text-emerald-200/90">Добавлено в коллекцию</p>
                <p class="text-[10px] text-emerald-100/70">
                  Осколков осталось: {{ openResult?.shards_remaining ?? wallet.shards }}
                </p>
                <button
                  type="button"
                  class="mt-2 w-full rounded-xl bg-amber-400 py-2.5 text-[13px] font-semibold text-black hover:bg-amber-300 transition"
                  @click="closeBoosterResult"
                >
                  Закрыть
                </button>
              </div>
              <div v-else class="py-8 px-6 text-center">
                <p class="text-[13px] text-yellow-100">Карты добавлены в коллекцию.</p>
                <p class="text-[10px] text-emerald-100/70 mt-2">Осколков осталось: {{ openResult?.shards_remaining ?? wallet.shards }}</p>
                <button
                  type="button"
                  class="mt-4 w-full rounded-xl bg-amber-400 py-2.5 text-[13px] font-semibold text-black"
                  @click="closeBoosterResult"
                >
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import StoreItemPreview from '@/components/StoreItemPreview.vue'
import { useTutorialManager } from '@/tutorial/TutorialManager.js'
import CardPowerDiamond from '@/components/CardPowerDiamond.vue'
import { useCosmeticsStore, BOOSTER_PRESETS } from '@/stores/cosmeticsStore'
import {
  fetchWallet,
  fetchStoreItems,
  fetchPurchaseHistory,
  purchaseItem,
  equipItem,
} from '@/api/store'
import { openBooster } from '@/api/boosters'
import { invalidateDeckAndCardsCache, getCurrentUserCardsCached } from '@/api/users'

const COSMETIC_TYPES = ['arena_skin', 'card_skin', 'capture_effect', 'profile_icon', 'title']

const wallet = ref({ shards: 0 })
const allItems = ref([])
const loadingStore = ref(true)
const activeTab = ref('decor')
const tutorial = useTutorialManager()
const { equipped, setEquipped } = useCosmeticsStore()

const openingBoosterId = ref(null)
const openError = ref(null)
const openResult = ref(null)
const openResultMulti = ref(false)

const decorations = computed(() =>
  allItems.value.filter((it) => COSMETIC_TYPES.includes(it.type)),
)
const boosters = computed(() =>
  allItems.value.filter((it) => it.type === 'booster'),
)

const SLOT_BY_TYPE = {
  arena_skin: 'arena_skin',
  card_skin: 'card_skin',
  capture_effect: 'capture_effect',
  profile_icon: 'avatar',
  title: 'title',
}

const TYPE_LABELS = {
  arena_skin: 'Фон поля',
  card_skin: 'Скин карты',
  capture_effect: 'Эффект захвата',
  profile_icon: 'Аватар',
  title: 'Титул',
}

function typeLabel(type) {
  return TYPE_LABELS[type] ?? type ?? 'Товар'
}

function canAfford(item) {
  return wallet.value.shards >= (item.price_shards ?? 0)
}

function canAffordN(item, n) {
  return wallet.value.shards >= (item.price_shards ?? 0) * n
}

function itemEquipped(item) {
  const slot = slotForItem(item)
  return slot && equipped.value[slot] === item.id
}

function slotForItem(item) {
  return SLOT_BY_TYPE[item.type] ?? null
}

function helperText(item) {
  if (!item.owned) {
    return item.isFree ? 'Доступно по умолчанию.' : 'После покупки можно экипировать.'
  }
  if (itemEquipped(item)) return 'Сейчас используется.'
  return 'В инвентаре. Нажми «Выбрать», чтобы применить.'
}

async function buy(item) {
  if (item.owned || (!item.isFree && !canAfford(item)) || !item.is_available) return
  try {
    const data = await purchaseItem(item.id, 1)
    if (data?.wallet && typeof data.wallet.shards === 'number') {
      wallet.value.shards = data.wallet.shards
    }
    allItems.value = allItems.value.map((i) =>
      i.id === item.id ? { ...i, owned: true } : i,
    )
  } catch (e) {
    console.error('Не удалось купить товар', e)
  }
}

async function equip(item) {
  const slot = slotForItem(item)
  if (!slot || !item.owned) return
  try {
    await equipItem({ item_id: item.id, slot })
    const meta = slot === 'avatar' && item.payload?.image_url ? { imageUrl: item.payload.image_url } : {}
    setEquipped(slot, item.id, meta)
  } catch (e) {
    console.error('Не удалось экипировать товар', e)
  }
}

/** Та же генерация картинки карты, что в коллекции и в игре: image_url с бэка или DiceBear bottts-neutral по id */
function getCardImageUrl(card) {
  if (!card) return null
  const url = card.image_url ?? card.imageUrl
  if (url) return url
  const id = card.id ?? card.card_id
  if (!id) return null
  return `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(id)}&radius=24`
}

const RARITY_LABELS = { common: 'Обычная', rare: 'Редкая', epic: 'Эпик', legendary: 'Легендарная' }
function rarityLabel(r) {
  return RARITY_LABELS[String(r).toLowerCase()] ?? r ?? ''
}

function rarityBorderClass(rarity) {
  const r = String(rarity || '').toLowerCase()
  if (r === 'legendary') return 'border-amber-400 shadow-amber-500/40'
  if (r === 'epic') return 'border-purple-400/90 shadow-purple-500/30'
  if (r === 'rare') return 'border-blue-400/80 shadow-blue-500/20'
  return 'border-slate-400/60'
}

function rarityBadgeClass(rarity) {
  const r = String(rarity || '').toLowerCase()
  if (r === 'legendary') return 'bg-amber-500/90 text-black'
  if (r === 'epic') return 'bg-purple-500/90 text-white'
  if (r === 'rare') return 'bg-blue-500/80 text-white'
  return 'bg-slate-500/80 text-white'
}

function boosterCardClass(boosterId) {
  const preset = BOOSTER_PRESETS[boosterId]
  if (!preset?.bg) return ''
  return `bg-gradient-to-br ${preset.bg}`
}

function refreshCollectionAfterOpen() {
  invalidateDeckAndCardsCache()
  getCurrentUserCardsCached().catch(() => {})
}

async function openBoosterClick(item) {
  if (!canAfford(item) || openingBoosterId.value) return
  openResultMulti.value = false
  openingBoosterId.value = item.id
  openError.value = null
  openResult.value = null
  try {
    const data = await openBooster(item.id)
    if (data?.shards_remaining !== undefined) {
      wallet.value.shards = data.shards_remaining
    }
    const isNew = data?.new_to_collection ?? data?.is_new ?? false
    openResult.value = {
      card: data?.card ?? null,
      instance_id: data?.instance_id,
      shards_remaining: data?.shards_remaining ?? wallet.value.shards,
      is_new: isNew,
    }
    refreshCollectionAfterOpen()
  } catch (e) {
    const status = e?.response?.status
    const msg = e?.response?.data?.message ?? e?.message
    if (status === 409) {
      openError.value = 'Недостаточно осколков'
    } else {
      openError.value = msg || 'Не удалось открыть бустер'
    }
    openResult.value = null
  } finally {
    openingBoosterId.value = null
  }
}

async function openBoosterClickX5(item) {
  const n = 5
  if (!canAffordN(item, n) || openingBoosterId.value) return
  openResultMulti.value = true
  openingBoosterId.value = item.id
  openError.value = null
  openResult.value = null
  try {
    const cards = []
    let lastShards = wallet.value.shards
    for (let i = 0; i < n; i++) {
      const data = await openBooster(item.id)
      lastShards = data?.shards_remaining ?? lastShards
      const isNew = data?.new_to_collection ?? data?.is_new ?? false
      cards.push({ card: data?.card ?? null, is_new: isNew })
    }
    wallet.value.shards = lastShards
    openResult.value = { cards, shards_remaining: lastShards }
    refreshCollectionAfterOpen()
  } catch (e) {
    const status = e?.response?.status
    const msg = e?.response?.data?.message ?? e?.message
    if (status === 409) {
      openError.value = 'Недостаточно осколков'
    } else {
      openError.value = msg || 'Не удалось открыть бустеры'
    }
    openResult.value = null
  } finally {
    openingBoosterId.value = null
  }
}

function closeBoosterResult() {
  openResult.value = null
  openResultMulti.value = false
  openError.value = null
}

function setDefaultEquipped(items) {
  const slots = { arena_skin: true, card_skin: true, capture_effect: true, avatar: true, title: true }
  const slotByType = { arena_skin: 'arena_skin', card_skin: 'card_skin', capture_effect: 'capture_effect', profile_icon: 'avatar', title: 'title' }
  for (const item of items) {
    if (!COSMETIC_TYPES.includes(item.type)) continue
    const slot = slotByType[item.type]
    if (!slot || !item.isFree || !item.owned) continue
    if (!equipped.value[slot]) {
      setEquipped(slot, item.id)
    }
  }
}

function mapStoreItem(it, purchasedIds) {
  const price = it.price_shards ?? 0
  const isFree = price === 0
  const owned = purchasedIds.has(it.id) || isFree
  return {
    id: it.id,
    type: (it.type || 'arena_skin').toLowerCase(),
    title: it.title ?? '',
    description: it.description ?? '',
    price_shards: price,
    is_available: it.is_available !== false,
    owned,
    isFree,
    payload: it.payload ?? {},
  }
}

async function loadStore() {
  try {
    const [walletData, itemsData, boostersData, purchasesData] = await Promise.all([
      fetchWallet(),
      fetchStoreItems({ available_only: false, per_page: 100 }),
      fetchStoreItems({ type: 'booster', available_only: false, per_page: 20 }).catch(() => ({ items: [] })),
      fetchPurchaseHistory({ per_page: 100 }).catch(() => ({ items: [] })),
    ])

    if (walletData && typeof walletData.shards === 'number') {
      wallet.value.shards = walletData.shards
    }

    const purchasedIds = new Set(
      (purchasesData?.items ?? []).map((p) => p.store_item_id ?? p.item_id).filter(Boolean),
    )

    const decorItems = (itemsData?.items ?? [])
      .filter((it) => it.is_available !== false)
      .map((it) => mapStoreItem(it, purchasedIds))

    const boosterItems = (boostersData?.items ?? [])
      .filter((it) => it.is_available !== false)
      .map((it) => mapStoreItem(it, purchasedIds))

    const seen = new Set(decorItems.map((i) => i.id))
    const merged = [...decorItems]
    for (const b of boosterItems) {
      if (!seen.has(b.id)) {
        seen.add(b.id)
        merged.push(b)
      }
    }

    allItems.value = merged
    setDefaultEquipped(merged)
  } catch (e) {
    console.error('Не удалось загрузить магазин', e)
    allItems.value = []
  } finally {
    loadingStore.value = false
  }
}

onMounted(() => {
  loadStore()
  if (tutorial.tutorialEnabled) setTimeout(() => tutorial.trigger('store_intro'), 500)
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
@keyframes booster-open {
  0%, 100% { transform: scale(1) rotate(0deg); }
  15% { transform: scale(1.08) rotate(-4deg); }
  30% { transform: scale(1.08) rotate(4deg); }
  45% { transform: scale(1.12) rotate(-2deg); }
  60% { transform: scale(1.12) rotate(2deg); }
  75% { transform: scale(1.05) rotate(0deg); }
}
.animate-booster-open {
  animation: booster-open 0.6s ease-in-out infinite;
}
@keyframes card-reveal {
  0% { opacity: 0; transform: scale(0.3); }
  60% { transform: scale(1.08); }
  100% { opacity: 1; transform: scale(1); }
}
.animate-card-reveal {
  animation: card-reveal 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
  opacity: 0;
}
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.booster-overlay-enter-active,
.booster-overlay-leave-active {
  transition: opacity 0.25s ease;
}
.booster-overlay-enter-from,
.booster-overlay-leave-to {
  opacity: 0;
}
</style>
