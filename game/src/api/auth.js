import http, { setTokens, clearTokens } from './http'

export async function registerGuest() {
  const { data } = await http.post('/auth/register')
  setTokens(data)
  return data
}

export async function validateJwt(jwt) {
  if (!jwt) return { valid: false }
  try {
    const { data } = await http.post('/auth/login', { jwt })
    return data
  } catch {
    clearTokens()
    return { valid: false }
  }
}

