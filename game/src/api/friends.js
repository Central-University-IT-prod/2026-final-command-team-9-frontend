import http from './http'

export async function fetchFriends() {
  const { data } = await http.get('/friends')
  return data
}

export async function addFriend(userId) {
  const { data } = await http.post('/friends', { user_id: userId })
  return data
}

export async function deleteFriend(friendUserId) {
  const { data } = await http.delete(`/friends/${friendUserId}`)
  return data
}

export async function createFriendlyInvite(friendUserId, payload = {}) {
  const body = { friend_user_id: friendUserId, ...payload }
  const { data } = await http.post('/friends/invites', body)
  return data
}

export async function fetchIncomingInvites() {
  const { data } = await http.get('/friends/invites/incoming')
  return data
}

export async function fetchOutgoingInvites() {
  const { data } = await http.get('/friends/invites/outgoing')
  return data
}

export async function acceptFriendlyInvite(inviteId, payload = {}) {
  const { data } = await http.post(`/friends/invites/${inviteId}/accept`, payload)
  return data
}

export async function rejectFriendlyInvite(inviteId) {
  const { data } = await http.post(`/friends/invites/${inviteId}/reject`)
  return data
}

export async function cancelFriendlyInvite(inviteId) {
  const { data } = await http.delete(`/friends/invites/${inviteId}`)
  return data
}

