import { ref, computed } from 'vue'

const STORAGE_KEY = 'tt_tutorial_status' // null | 'on' | 'off' | 'done'
const SEEN_KEY = 'tt_tutorial_seen_steps' // JSON-объект с флагами просмотренных шагов

function loadStatus() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || null
  } catch {
    return null
  }
}

function saveStatus(value) {
  try {
    if (value) {
      window.localStorage.setItem(STORAGE_KEY, String(value))
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // ignore
  }
}

function loadSeenSteps() {
  try {
    const raw = window.localStorage.getItem(SEEN_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function saveSeenSteps(map) {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(map || {}))
  } catch {
    // ignore
  }
}

const status = ref(loadStatus())
const currentHint = ref(null)
const seenSteps = ref(loadSeenSteps())
/** Очередь подсказок: при «Понятно» сразу показывается следующая */
const hintQueue = ref([])

const STEPS = {
  home_start: {
    title: 'С чего начать',
    text: 'Нажми «В бой» для поиска матча или открой вкладку «Колода», чтобы собрать руку из 5 карт.',
  },
  home_battle_btn: {
    title: 'В бой',
    text: 'Ты перейдёшь в матч 3×3. Сначала собери колоду из 5 карт во вкладке «Колода», если ещё не собрал.',
  },
  home_friends_btn: {
    title: 'Битва с другом',
    text: 'Пригласи друга по ID или прими его приглашение — матч будет приватным.',
  },
  deck_intro: {
    title: 'Твоя колода',
    text: 'Вверху — активная рука (5 карт на матч). Ниже — коллекция. Нажимай на карту в коллекции, чтобы добавить или заменить в руке.',
  },
  deck_cards: {
    title: 'Колода',
    text: 'Нажми «В руку» или выбери слот для замены. Рука сохраняется автоматически.',
  },
  deck_hand: {
    title: 'Карта в руке',
    text: 'Здесь можно заменить карту: нажми на другую в коллекции и выбери этот слот, либо убери карту из руки.',
  },
  battle_intro: {
    title: 'Матч 3×3',
    text: 'Карта захватывает соседнюю клетку, если у неё больше очков по той стороне, которой она примыкает к клетке. Особые режимы видны над полем. Побеждает игрок, у которого на поле больше своих карт. Удачи!',
  },
  battle_select_card: {
    title: 'Выбор карты',
    text: 'Сначала выбери карту внизу — это твоя рука на этот матч.',
  },
  battle_place_card: {
    title: 'Ход',
    text: 'Теперь нажми на свободную клетку на поле — карта будет разыграна туда и может захватить соседние клетки.',
  },
  tasks_intro: {
    title: 'Задачи',
    text: 'Выполняй задания и получай награды. Банковские задачи выделены отдельным оформлением.',
  },
  store_intro: {
    title: 'Магазин',
    text: 'Трать осколки на украшения (титулы, аватары) и бустерпаки карт.',
  },
  rating_intro: {
    title: 'Рейтинг',
    text: 'Здесь — твой MMR и очки сезона (XP). Сезонный рейтинг по XP (задачи и матчи), общий — по трофеям. В конце сезона топ получает награды.',
  },
}

const showFirstRunModal = computed(() => status.value == null || status.value === '')
const tutorialEnabled = computed(() => status.value === 'on')
const currentHintValue = computed(() => currentHint.value)

function acceptTutorial() {
  status.value = 'on'
  saveStatus('on')
  // Сразу показываем первую подсказку
  seenSteps.value.home_start = true
  saveSeenSteps(seenSteps.value)
  currentHint.value = { id: 'home_start', ...STEPS.home_start }
}

function declineTutorial() {
  status.value = 'off'
  saveStatus('off')
  currentHint.value = null
  hintQueue.value = []
}

function completeTutorial() {
  status.value = 'done'
  saveStatus('done')
  currentHint.value = null
  hintQueue.value = []
}

/**
 * Показать подсказку по шагу. Уже показанные шаги не повторяются.
 * Если подсказка уже открыта — новая идёт в очередь и покажется после «Понятно».
 */
function trigger(stepId) {
  if (!tutorialEnabled.value) return
  if (!stepId || !STEPS[stepId]) return
  if (seenSteps.value[stepId]) return
  seenSteps.value[stepId] = true
  saveSeenSteps(seenSteps.value)
  const hint = { id: stepId, ...STEPS[stepId] }
  if (!currentHint.value) {
    currentHint.value = hint
  } else {
    hintQueue.value.push(hint)
  }
}

function closeHint() {
  currentHint.value = null
  if (hintQueue.value.length > 0) {
    currentHint.value = hintQueue.value.shift()
  }
}

export function useTutorialManager() {
  return {
    status,
    currentHint,
    currentHintValue,
    showFirstRunModal,
    tutorialEnabled,
    // actions
    acceptTutorial,
    declineTutorial,
    completeTutorial,
    trigger,
    closeHint,
  }
}

