import axios from 'axios'

// Базовый URL API.
// В dev ходим через прокси Vite на /api/, чтобы не упираться в CORS.
// В проде можно переопределить через VITE_API_BASE_URL, если нужно.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? '/api/v1/'

export const accessTokenKey = 'tt_access_token'
export const refreshTokenKey = 'tt_refresh_token'

export function getAccessToken() {
  return window.localStorage.getItem(accessTokenKey)
}

export function setTokens({ access_token, refresh_token }) {
  if (access_token) {
    window.localStorage.setItem(accessTokenKey, access_token)
  }
  if (refresh_token) {
    window.localStorage.setItem(refreshTokenKey, refresh_token)
  }
}

export function clearTokens() {
  window.localStorage.removeItem(accessTokenKey)
  window.localStorage.removeItem(refreshTokenKey)
}

const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
})

http.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status
    const url = err?.config?.url ?? ''
    // После чистки базы или истёкших токенов /users/me может отдавать 401/403/404.
    // В этом случае чистим токены, чтобы следующий refresh зарегистрировал гостя.
    if ((status === 401 || status === 403 || status === 404) && (url.includes('/users/me') || url.endsWith('/me'))) {
      clearTokens()
    }
    return Promise.reject(err)
  }
)

export default http

