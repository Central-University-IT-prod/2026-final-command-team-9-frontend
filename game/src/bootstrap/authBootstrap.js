import { getAccessToken } from '@/api/http'
import { registerGuest } from '@/api/auth'

const userStorageKey = 'tt_current_user'

// Минимальный bootstrap:
// - если токен уже есть, ничего не делаем
// - если токена нет, один раз пробуем создать гостя
// Любые ошибки не блокируют монтирование UI.
export async function ensureAuth() {
  const token = getAccessToken()
  if (token) return

  try {
    const data = await registerGuest()
    if (data?.user) {
      window.localStorage.setItem(userStorageKey, JSON.stringify(data.user))
    }
  } catch (e) {
    console.error('Не удалось зарегистрировать гостя (скорее всего CORS). Продолжаем без токена.', e)
  }
}

