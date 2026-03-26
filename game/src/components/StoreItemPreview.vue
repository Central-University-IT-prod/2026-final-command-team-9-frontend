<template>
  <div
    class="h-full w-full overflow-hidden rounded-lg flex flex-col relative"
    :class="containerClass"
  >
    <!-- если есть картинка в payload — показываем её -->
    <img
      v-if="item?.payload?.image_url"
      :src="item.payload.image_url"
      :alt="item?.title"
      class="absolute inset-0 w-full h-full object-cover z-0"
    >
    <template v-else>
      <div class="flex-1 flex items-center justify-center min-h-0 w-full h-full">
      <!-- arena_skin: цвет по названию/ид (пресеты + ключевые слова) -->
      <div
        v-if="item.type === 'arena_skin'"
        class="grid grid-cols-3 gap-0.5 p-1 w-full h-full rounded-lg overflow-hidden"
        :class="arenaGridClass"
      >
        <div
          v-for="i in 9"
          :key="i"
          class="aspect-square rounded border border-white/20"
        />
      </div>

      <!-- card_skin: явно видно стиль — подпись «Золото»/«Лёд»/«Огонь» и свой фон -->
      <div
        v-else-if="item.type === 'card_skin'"
        class="w-2/3 h-3/4 rounded-lg border-2 flex flex-col items-center justify-center mx-auto gap-0.5"
        :class="[cardSkinBg, cardSkinBorder, cardSkinShadow]"
      >
        <span class="text-sm font-bold text-white/95">{{ cardSkinLabel }}</span>
        <span class="text-[9px] text-white/80">{{ item.title || 'Карта' }}</span>
      </div>

      <!-- capture_effect: иконка + название -->
      <div
        v-else-if="item.type === 'capture_effect'"
        class="flex flex-col items-center justify-center w-full h-full gap-0.5"
      >
        <span class="text-xl opacity-90">{{ captureEffectIcon }}</span>
        <span class="text-[9px] text-yellow-200/90 truncate max-w-full px-1">{{ item.title || 'Эффект' }}</span>
      </div>

      <!-- profile_icon: аватар (лицо/персонаж), уникальный по товару -->
      <div
        v-else-if="item.type === 'profile_icon'"
        class="w-full h-full flex flex-col items-center justify-center rounded-full overflow-hidden border-2 border-yellow-300/70 mx-auto bg-gradient-to-br from-amber-600/40 to-slate-800"
      >
        <img
          :src="profileIconUrl"
          :alt="item.title"
          class="w-full h-full object-cover"
        >
      </div>

      <!-- title: сам текст титула -->
      <div
        v-else-if="item.type === 'title'"
        class="px-2 py-1 rounded border border-yellow-300/70 text-[10px] font-semibold truncate max-w-full text-center"
        :class="previewBg"
      >
        {{ item.title || 'Титул' }}
      </div>

      <!-- booster -->
      <div
        v-else-if="item.type === 'booster'"
        class="flex flex-col items-center justify-center"
      >
        <span class="text-lg">📦</span>
        <span class="text-[8px] text-yellow-200/90">{{ item.title || 'Бустер' }}</span>
      </div>

      <!-- fallback -->
      <span v-else class="text-sm text-yellow-200/80">{{ typeLabel }}</span>
      </div>
    </template>

    <!-- подпись — название предмета -->
    <div
      v-if="item?.title"
      class="absolute bottom-0 left-0 right-0 py-0.5 px-1 text-[9px] font-medium text-center truncate bg-black/75 text-yellow-100 z-10"
    >
      {{ item.title }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { ARENA_PRESETS } from '@/stores/cosmeticsStore'
import bullSrc from '@/assets/бык.png'
import coinSrc from '@/assets/монета.png'
import diamondSrc from '@/assets/брюлик.png'

const props = defineProps({
  item: { type: Object, required: true },
  /** индекс в списке — для дополнительной уникальности при одинаковых id */
  index: { type: Number, default: undefined },
})

function hash(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h) + str.charCodeAt(i)
  return Math.abs(h)
}

/** Ключевые слова в названии/ид → градиент поля */
const ARENA_NAME_THEMES = [
  { keys: ['банк', 'зал', 'банковск'], class: 'bg-gradient-to-br from-amber-800/70 via-yellow-900/60 to-stone-950' },
  { keys: ['неон', 'сетка', 'неонов'], class: 'bg-gradient-to-br from-cyan-500/40 via-fuchsia-900/50 to-slate-950' },
  { keys: ['ocean', 'океан', 'море', 'sea', 'water'], class: 'bg-gradient-to-br from-cyan-600/50 via-blue-900 to-slate-950' },
  { keys: ['fire', 'огонь', 'огнен', 'flame'], class: 'bg-gradient-to-br from-red-500/40 via-amber-900 to-slate-950' },
  { keys: ['gold', 'золот', 'golden'], class: 'bg-gradient-to-br from-amber-500/50 via-yellow-900 to-amber-950' },
  { keys: ['marble', 'мрамор'], class: 'bg-gradient-to-br from-slate-300/60 via-slate-500/40 to-slate-800' },
  { keys: ['sunset', 'закат', 'rose', 'розов'], class: 'bg-gradient-to-br from-orange-500/50 via-rose-900 to-slate-950' },
  { keys: ['void', 'пустот', 'космос', 'space'], class: 'bg-gradient-to-br from-violet-600/40 via-slate-950 to-black' },
  { keys: ['classic', 'классик', 'default', 'дефолт', 'зелен'], class: 'bg-gradient-to-br from-emerald-500/40 via-emerald-900 to-slate-900' },
]

/** Уникальные градиенты для fallback (по хешу названия) */
const ARENA_FALLBACK_GRADIENTS = [
  'bg-gradient-to-br from-emerald-600/50 via-emerald-900 to-slate-950',
  'bg-gradient-to-br from-teal-600/50 via-slate-900 to-slate-950',
  'bg-gradient-to-br from-indigo-600/50 via-slate-900 to-slate-950',
  'bg-gradient-to-br from-rose-700/50 via-slate-900 to-slate-950',
  'bg-gradient-to-br from-amber-700/50 via-slate-900 to-slate-950',
  'bg-gradient-to-br from-sky-600/50 via-slate-900 to-slate-950',
  'bg-gradient-to-br from-lime-600/40 via-slate-900 to-slate-950',
  'bg-gradient-to-br from-orange-700/50 via-slate-900 to-slate-950',
]

/** Заглушка для совместимости со старым шаблоном (стиль ячейки не используется — фон на контейнере) */
function arenaCellStyle() {
  return {}
}

/** Поле: цвет по названию; если не подошло — уникальный по хешу id+title */
const arenaGridClass = computed(() => {
  const id = props.item?.id ?? ''
  const title = (props.item?.title ?? '').toLowerCase()
  const combined = `${id} ${title}`.toLowerCase()
  if (ARENA_PRESETS[id]) return ARENA_PRESETS[id]
  const found = ARENA_NAME_THEMES.find(({ keys }) => keys.some((k) => combined.includes(k)))
  if (found) return found.class
  const idx = hash(id + title) % ARENA_FALLBACK_GRADIENTS.length
  return ARENA_FALLBACK_GRADIENTS[idx]
})

/** Аватар: полноценная картинка (лицо/персонаж), уникальная по id+title */
const AVATAR_STYLES = ['avataaars', 'lorelei', 'bottts', 'notionists', 'fun-emoji', 'personas', 'pixel-art']
const profileIconUrl = computed(() => {
  const id = String(props.item?.id ?? '').toLowerCase()
  if (id.includes('bull') || id.includes('бык')) return bullSrc
  if (id.includes('coin') || id.includes('монет')) return coinSrc
  if (id.includes('diamond') || id.includes('брюлик') || id.includes('брилл')) return diamondSrc
  const title = (props.item?.title ?? '').trim() || id
  const seed = `${id}-${title}`
  const style = AVATAR_STYLES[hash(seed) % AVATAR_STYLES.length]
  return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(seed)}&size=80`
})

/** По id + названию определяем тему карты (золото/лёд/огонь) */
function cardSkinTheme(combined) {
  const c = combined.toLowerCase()
  if (/gold|золот/.test(c)) return 'gold'
  if (/ice|frost|лед|лёд|холод|мороз/.test(c)) return 'ice'
  if (/fire|огон|пламя|огнен/.test(c)) return 'fire'
  return null
}

const cardSkinThemeValue = computed(() => {
  const id = props.item?.id ?? ''
  const title = props.item?.title ?? ''
  return cardSkinTheme(`${id} ${title}`)
})

const cardSkinBorder = computed(() => {
  const t = cardSkinThemeValue.value
  if (t === 'gold') return 'border-amber-400'
  if (t === 'ice') return 'border-cyan-400'
  if (t === 'fire') return 'border-orange-500'
  return 'border-yellow-300/70'
})

const cardSkinShadow = computed(() => {
  const t = cardSkinThemeValue.value
  if (t === 'gold') return 'shadow-[0_0_14px_rgba(251,191,36,0.5)]'
  if (t === 'ice') return 'shadow-[0_0_14px_rgba(34,211,238,0.4)]'
  if (t === 'fire') return 'shadow-[0_0_14px_rgba(249,115,22,0.5)]'
  return 'shadow-lg'
})

/** Фон карты по названию/стилю */
const cardSkinBg = computed(() => {
  const t = cardSkinThemeValue.value
  if (t === 'gold') return 'bg-gradient-to-br from-amber-500/80 via-yellow-700/70 to-amber-950'
  if (t === 'ice') return 'bg-gradient-to-br from-cyan-400/70 via-blue-800/70 to-slate-950'
  if (t === 'fire') return 'bg-gradient-to-br from-orange-500/80 via-red-800/70 to-slate-950'
  return 'bg-gradient-to-br from-slate-500/60 to-slate-900'
})

/** Подпись стиля карты по названию */
const cardSkinLabel = computed(() => {
  const t = cardSkinThemeValue.value
  if (t === 'gold') return 'Золото'
  if (t === 'ice') return 'Лёд'
  if (t === 'fire') return 'Огонь'
  return 'Классика'
})

const captureEffectIcon = computed(() => {
  const id = (props.item?.id ?? '').toLowerCase()
  if (id.includes('spark') || id.includes('flash')) return '✨'
  if (id.includes('bolt')) return '⚡'
  if (id.includes('star')) return '💫'
  return '⚡'
})

const previewBg = computed(() => {
  const p = props.item?.payload ?? {}
  if (p.background_class) return p.background_class
  if (p.preview_class) return p.preview_class
  const id = props.item?.id ?? ''
  if (props.item?.type === 'arena_skin' && ARENA_PRESETS[id]) {
    return ARENA_PRESETS[id]
  }
  const defaults = {
    arena_skin: 'bg-gradient-to-br from-emerald-600/60 to-slate-900',
    card_skin: 'bg-gradient-to-br from-amber-600/60 to-slate-900',
    capture_effect: 'bg-amber-500/30',
    profile_icon: 'bg-gradient-to-br from-yellow-500/50 to-amber-800',
    title: 'bg-gradient-to-r from-yellow-600/40 to-amber-700/40',
    booster: 'bg-transparent',
  }
  return defaults[props.item?.type] ?? 'bg-gradient-to-br from-emerald-500/40 to-slate-900'
})

const containerClass = computed(() => {
  if (props.item?.type === 'arena_skin') return 'bg-slate-900/80'
  return ''
})

const typeLabel = computed(() => {
  const labels = {
    arena_skin: 'Поле',
    card_skin: 'Карта',
    capture_effect: 'Эффект',
    profile_icon: 'Аватар',
    title: 'Титул',
    booster: 'Бустер',
  }
  return labels[props.item?.type] ?? 'Товар'
})
</script>
