import http from './http'

export async function fetchMyDecks() {
  const { data } = await http.get('/decks')
  return data
}

export async function createDeck(name, cardIds) {
  const { data } = await http.post('/decks', {
    name,
    card_ids: cardIds,
  })
  return data
}

export async function fetchDeck(deckId) {
  const { data } = await http.get(`/decks/${deckId}`)
  return data
}

export async function updateDeck(deckId, payload) {
  const { data } = await http.patch(`/decks/${deckId}`, payload)
  return data
}

export async function deleteDeck(deckId) {
  const { data } = await http.delete(`/decks/${deckId}`)
  return data
}

export async function updateDeckCards(deckId, cardIds) {
  const { data } = await http.patch(`/decks/${deckId}`, {
    card_ids: cardIds,
  })
  return data
}

