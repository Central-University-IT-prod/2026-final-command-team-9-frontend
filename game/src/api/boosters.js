import http from './http'

/**
 * POST /v1/boosters/open
 * @param {string} boosterId - id товара из магазина (itm_booster_basic | itm_booster_standard | itm_booster_premium)
 * @returns {Promise<{ booster_id: string, card: CardOut, shards_remaining: number }>}
 */
export async function openBooster(boosterId) {
  const { data } = await http.post('/boosters/open', {
    booster_id: boosterId,
  })
  return data
}

