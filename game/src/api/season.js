import http from './http'

/** GET /season/current — текущий активный сезон или null */
export async function fetchSeasonCurrent() {
  const { data } = await http.get('/season/current')
  return data
}

/** GET /season/history — список завершённых сезонов с метриками */
export async function fetchSeasonHistory() {
  const { data } = await http.get('/season/history')
  return data
}

/** POST /users/me/season-reward — забрать сезонную награду (только в межсезонье) */
export async function claimSeasonReward() {
  const { data } = await http.post('/users/me/season-reward')
  return data
}
