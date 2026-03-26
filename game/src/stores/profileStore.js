import { ref } from 'vue'
import { getAccessToken, clearTokens } from '@/api/http'
import { fetchCurrentUserProfile, getCurrentUserActiveDeckCached, getCurrentUserCardsCached } from '@/api/users'
import { registerGuest } from '@/api/auth'

const USER_STORAGE_KEY = 'tt_current_user'

const profile = ref({
  user: {
    id: '—',
    display_name: 'Игрок',
    avatar_url: null,
  },
  rating: {
    trophies: 0,
    league_name: null,
  },
})

const loading = ref(false)
const error = ref(null)

export function useProfileStore() {
  async function refreshProfile() {
    if (loading.value) return
    loading.value = true
    error.value = null
    try {
      // При первом заходе токена нет — сразу регистрируем гостя, чтобы не получать 403 на /users/me
      if (!getAccessToken()) {
        await registerGuest()
      }
      let data
      try {
        data = await fetchCurrentUserProfile()
      } catch (e) {
        const code = e?.response?.status
        if (code === 401 || code === 403) {
          // Токен истёк/недействителен или пользователь не авторизован — перерегистрируем гостя и пробуем снова
          await registerGuest()
          data = await fetchCurrentUserProfile()
        } else if (code === 404) {
          // Пользователь не найден (удалён и т.п.) — сбрасываем профиль, очищаем токен и локальные данные, создаём нового игрока
          profile.value = {
            user: { id: '—', display_name: 'Игрок', avatar_url: null },
            rating: { trophies: 0, league_name: null },
          }
          clearTokens()
          try {
            window.localStorage.removeItem(USER_STORAGE_KEY)
          } catch {
            // ignore
          }
          await registerGuest()
          data = await fetchCurrentUserProfile()
        } else {
          throw e
        }
      }
      // Если по каким-то причинам профиль пустой или без user.id — создаём гостя ещё раз
      if (!data?.user || !data.user.id) {
        await registerGuest()
        data = await fetchCurrentUserProfile()
      }

      profile.value = data
      if (data?.user?.id) {
        getCurrentUserActiveDeckCached().catch(() => {})
        getCurrentUserCardsCached().catch(() => {})
      }
    } catch (e) {
      // 403/404 при первом заходе или «игрок не найден» — не показываем как ошибку (создали нового)
      const code = e?.response?.status
      if (code !== 401 && code !== 403 && code !== 404) {
        error.value = e
      }
    } finally {
      loading.value = false
    }
  }

  return {
    profile,
    loading,
    error,
    refreshProfile,
  }
}

