import { ref, readonly } from 'vue'
import bullSrc from '@/assets/бык.png'
import coinSrc from '@/assets/монета.png'
import diamondSrc from '@/assets/брюлик.png'

const STORAGE_KEY = 'cc_equipped_cosmetics'

const equipped = ref({
  arena_skin: null,
  card_skin: null,
  capture_effect: null,
  avatar: null,
  title: null,
})
/** Доп. данные экипировки (image_url для аватаров и т.д.) */
const equippedMeta = ref({})

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const metaRaw = localStorage.getItem(STORAGE_KEY + '_meta')
    if (raw) {
      const data = JSON.parse(raw)
      equipped.value = {
        arena_skin: data.arena_skin ?? null,
        card_skin: data.card_skin ?? null,
        capture_effect: data.capture_effect ?? null,
        avatar: data.avatar ?? null,
        title: data.title ?? null,
      }
    }
    if (metaRaw) {
      equippedMeta.value = JSON.parse(metaRaw)
    } else {
      equippedMeta.value = {}
    }
  } catch {
    equipped.value = {
      arena_skin: null,
      card_skin: null,
      capture_effect: null,
      avatar: null,
      title: null,
    }
    equippedMeta.value = {}
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(equipped.value))
    localStorage.setItem(STORAGE_KEY + '_meta', JSON.stringify(equippedMeta.value))
  } catch (_) {}
}

export function useCosmeticsStore() {
  function setEquipped(slot, itemId, meta = {}) {
    equipped.value = { ...equipped.value, [slot]: itemId }
    if (meta.imageUrl && slot === 'avatar') {
      equippedMeta.value = { ...equippedMeta.value, avatar: meta.imageUrl }
    } else if (slot === 'avatar') {
      equippedMeta.value = { ...equippedMeta.value, avatar: undefined }
    }
    save()
  }

  function getArenaSkinClasses(itemId) {
    return ARENA_PRESETS[itemId] ?? 'bg-gradient-to-br from-emerald-500/40 via-emerald-900 to-slate-900'
  }

  function getCardSkinClasses(itemId) {
    if (!itemId) return ''
    const direct = CARD_SKIN_PRESETS[itemId]
    if (direct) return direct
    const s = String(itemId).toLowerCase()
    if (s.includes('gold') || s.includes('золот')) return CARD_SKIN_PRESETS.itm_card_skin_gold
    if (s.includes('ice') || s.includes('frost') || s.includes('лед') || s.includes('лёд')) return CARD_SKIN_PRESETS.itm_card_skin_ice
    if (s.includes('fire') || s.includes('flame') || s.includes('огон') || s.includes('плам')) return CARD_SKIN_PRESETS.itm_card_skin_fire
    return 'border-emerald-600/70'
  }

  function getCaptureEffectClass(itemId) {
    if (!itemId) return 'animate-card-capture'
    const direct = CAPTURE_EFFECT_PRESETS[itemId]
    if (direct) return direct
    const s = String(itemId).toLowerCase()
    if (s.includes('spark') || s.includes('искр')) return 'animate-card-capture-spark'
    if (s.includes('flash') || s.includes('вспыш')) return 'animate-card-capture-flash'
    return 'animate-card-capture'
  }

  function getTitleText(itemId) {
    if (!itemId) return null
    const preset = TITLE_PRESETS[itemId]
    if (preset) return preset
    const raw = String(itemId).replace(/^itm_title_/, '').replace(/_/g, ' ')
    return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : null
  }

  /** URL аватарки для экипированного profile_icon */
  function getAvatarImageUrl(itemId) {
    if (!itemId) return null
    const id = String(itemId)
    if (id.includes('bull') || id.includes('бык')) return bullSrc
    if (id.includes('coin') || id.includes('монет')) return coinSrc
    if (id.includes('diamond') || id.includes('брюлик') || id.includes('брилл')) return diamondSrc
    const stored = equippedMeta.value?.avatar
    if (stored) return stored
    if (!itemId) return null
    const styles = ['avataaars', 'bottts', 'lorelei', 'notionists', 'fun-emoji']
    const idx = Math.abs(hashCode(itemId)) % styles.length
    const seed = encodeURIComponent(itemId)
    return `https://api.dicebear.com/9.x/${styles[idx]}/svg?seed=${seed}&size=80`
  }

  return {
    equipped: readonly(equipped),
    setEquipped,
    getArenaSkinClasses,
    getCardSkinClasses,
    getCaptureEffectClass,
    getTitleText,
    getAvatarImageUrl,
    load,
  }
}

function hashCode(s) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i)
  return h
}

/** Пресеты фонов поля по item_id для GamePage и StorePage */
export const CAPTURE_EFFECT_PRESETS = {
  itm_effect_spark: 'animate-card-capture-spark',
  itm_effect_flash: 'animate-card-capture-flash',
}

export const CARD_SKIN_PRESETS = {
  // Важно: используем "внутреннее" свечение (shadow-inner), чтобы эффект не обрезался overflow-hidden.
  itm_card_skin_gold: 'border-amber-400 shadow-inner shadow-amber-400/50',
  itm_card_skin_ice: 'border-cyan-300 shadow-inner shadow-cyan-300/45',
  itm_card_skin_fire: 'border-orange-400 shadow-inner shadow-orange-400/55',
}

export const TITLE_PRESETS = {
  itm_title_legend: 'Легенда',
  itm_title_champion: 'Чемпион',
  itm_title_master: 'Мастер',
  itm_title_rookie: 'Новичок',
  itm_title_veteran: 'Ветеран',
  itm_title_pro: 'Профи',
  itm_title_beginner: 'Новичок',
  itm_title_gold: 'Золотой',
  itm_title_silver: 'Серебряный',
  itm_title_bronze: 'Бронзовый',
}

export const BOOSTER_PRESETS = {
  itm_booster_basic: { bg: 'from-emerald-600/70 to-slate-900', label: 'Базовый' },
  itm_booster_standard: { bg: 'from-amber-500/60 to-amber-900', label: 'Стандарт' },
  itm_booster_premium: { bg: 'from-yellow-400/70 via-amber-500/50 to-amber-950', label: 'Премиум' },
}

export const ARENA_PRESETS = {
  itm_arena_classic: 'bg-gradient-to-br from-emerald-600/50 via-emerald-900 to-slate-950',
  itm_arena_default: 'bg-gradient-to-br from-emerald-500/40 via-emerald-900 to-slate-900',
  itm_arena_marble: 'bg-gradient-to-br from-slate-300/60 via-slate-500/40 to-slate-800',
  itm_arena_gold: 'bg-gradient-to-br from-amber-500/50 via-yellow-900 to-amber-950',
  itm_arena_ocean: 'bg-gradient-to-br from-cyan-600/50 via-blue-900 to-slate-950',
  itm_arena_sunset: 'bg-gradient-to-br from-orange-500/50 via-rose-900 to-slate-950',
  itm_arena_void: 'bg-gradient-to-br from-violet-600/40 via-slate-950 to-black',
  itm_arena_fire: 'bg-gradient-to-br from-red-500/40 via-amber-900 to-slate-950',
}

load()
