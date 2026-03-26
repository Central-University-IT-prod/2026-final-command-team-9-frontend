import http from './http'

const DEFAULT_PER_PAGE = 100

export async function fetchCards(params = {}) {
  const { page, per_page, rarity, q } = params
  const { data } = await http.get('/cards', {
    params: {
      ...(page ? { page } : {}),
      ...(per_page ? { per_page } : {}),
      ...(rarity ? { rarity } : {}),
      ...(q ? { q } : {}),
    },
  })
  return data
}

/** Загрузить весь каталог карт без ограничений (все страницы). */
export async function fetchAllCards(params = {}) {
  const { rarity, q } = params
  const allItems = []
  let page = 1
  let total = 0
  do {
    const res = await fetchCards({ page, per_page: DEFAULT_PER_PAGE, rarity, q })
    const items = res?.items ?? []
    allItems.push(...items)
    total = res?.total ?? allItems.length
    if (items.length === 0 || allItems.length >= total) break
    page += 1
  } while (true)
  return { items: allItems, total: allItems.length }
}

export async function fetchCard(cardId) {
  const { data } = await http.get(`/cards/${cardId}`)
  return data
}

export async function disenchantCard(instanceId) {
  const { data } = await http.post(`/cards/instances/${instanceId}/disenchant`)
  return data
}

