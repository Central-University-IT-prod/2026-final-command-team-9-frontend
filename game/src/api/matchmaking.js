import http from './http'

export async function startMatchSearch(mode, deckId) {
  const body = {
    mode,
    deck_id: deckId,
  }
  const { data } = await http.post('/matchmaking/search', body)
  return data
}

export async function getMatchSearchStatus() {
  const { data } = await http.get('/matchmaking/search')
  return data
}

export async function cancelMatchSearch() {
  const { data } = await http.delete('/matchmaking/search')
  return data
}

