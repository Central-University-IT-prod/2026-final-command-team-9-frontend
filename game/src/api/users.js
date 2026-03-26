import http from './http'

let currentProfilePromise = null
let cachedDeckPromise = null
let cachedDeckUserId = null
let cachedCardsPromise = null
let cachedCardsUserId = null

export async function fetchCurrentUserProfile() {
  const { data } = await http.get('/users/me')
  return data
}

// Кэшируем профиль, чтобы не дергать /users/me по нескольку раз подряд.
export function getCurrentUserProfileCached() {
  if (!currentProfilePromise) {
    currentProfilePromise = fetchCurrentUserProfile().catch((err) => {
      currentProfilePromise = null
      throw err
    })
  }
  return currentProfilePromise
}

const DEFAULT_PER_PAGE = 100

/**
 * GET /users/{userId}/cards
 * @param {string} userId
 * @param {{ page?: number, per_page?: number }} params
 */
export async function fetchUserCards(userId, params = {}) {
  const { page, per_page } = params
  const { data } = await http.get(`/users/${userId}/cards`, {
    params: {
      ...(page != null ? { page } : {}),
      ...(per_page != null ? { per_page } : {}),
    },
  })
  return data
}

/** Загрузить всю коллекцию карт игрока без ограничений (все страницы). */
export async function fetchAllUserCards(userId) {
  const allItems = []
  let page = 1
  let total = 0
  do {
    const res = await fetchUserCards(userId, { page, per_page: DEFAULT_PER_PAGE })
    const items = res?.items ?? []
    allItems.push(...items)
    total = res?.total ?? allItems.length
    if (items.length === 0 || allItems.length >= total) break
    page += 1
  } while (true)
  return { items: allItems, total: allItems.length }
}

export async function fetchUserActiveDeck(userId) {
  const { data } = await http.get(`/users/${userId}/deck`)
  return data
}

export async function fetchMyStatistics() {
  const { data } = await http.get('/users/me/statistics')
  return data
}

export async function setMyActiveDeck(deckId) {
  const profile = await getCurrentUserProfileCached()
  const userId = profile?.user?.id
  const { data } = await http.put(`/users/${userId}/deck`, {
    deck_id: deckId,
  })
  return data
}

/** Кэш активной колоды по userId. Используется в игре и на вкладке «Колода». */
export function getCurrentUserActiveDeckCached() {
  return getCurrentUserProfileCached().then((profile) => {
    const uid = profile?.user?.id
    if (!uid) return null
    if (cachedDeckPromise && cachedDeckUserId === uid) return cachedDeckPromise
    cachedDeckUserId = uid
    cachedDeckPromise = fetchUserActiveDeck(uid).catch((err) => {
      cachedDeckPromise = null
      cachedDeckUserId = null
      throw err
    })
    return cachedDeckPromise
  })
}

/** Кэш карт игрока по userId. Загружает всю коллекцию (все страницы). Используется в игре и на вкладке «Колода». */
export function getCurrentUserCardsCached() {
  return getCurrentUserProfileCached().then((profile) => {
    const uid = profile?.user?.id
    if (!uid) return null
    if (cachedCardsPromise && cachedCardsUserId === uid) return cachedCardsPromise
    cachedCardsUserId = uid
    cachedCardsPromise = fetchAllUserCards(uid).catch((err) => {
      cachedCardsPromise = null
      cachedCardsUserId = null
      throw err
    })
    return cachedCardsPromise
  })
}

/** Сбросить кэш колоды и карт (например после смены колоды на вкладке «Колода»). */
export function invalidateDeckAndCardsCache() {
  cachedDeckPromise = null
  cachedDeckUserId = null
  cachedCardsPromise = null
  cachedCardsUserId = null
}

