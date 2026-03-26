import http from './http'

export async function fetchActiveMatch() {
  const { data } = await http.get('/matches/active')
  return data
}

export async function fetchMatchState(matchId) {
  const { data } = await http.get(`/matches/${matchId}`)
  return data
}

export async function surrenderMatch(matchId, payload) {
  const { data } = await http.delete(`/matches/${matchId}`, {
    data: payload,
  })
  return data
}

export async function finishMatch(matchId, payload) {
  const { data } = await http.post(`/matches/${matchId}/finish`, payload)
  return data
}

export async function makeMove(matchId, payload) {
  const { data } = await http.post(`/matches/${matchId}/moves`, payload)
  return data
}

export async function fetchMatchScore(matchId) {
  const { data } = await http.get(`/matches/${matchId}/score`)
  return data
}

/**
 * GET /matches/history
 * @param {{ limit?: number, offset?: number }} params
 * @returns {Promise<{ items: any[], total: number }>}
 */
export async function fetchMatchHistory(params = {}) {
  const { limit, offset } = params
  const { data } = await http.get('/matches/history', {
    params: {
      ...(limit != null ? { limit } : {}),
      ...(offset != null ? { offset } : {}),
    },
  })
  return data
}

