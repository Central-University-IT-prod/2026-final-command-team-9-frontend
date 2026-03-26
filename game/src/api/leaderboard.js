import http from './http'

/** GET /leaderboard — общий рейтинг по трофеям */
export async function fetchLeaderboard(params = {}) {
  const { limit = 100, offset = 0 } = params
  const { data } = await http.get('/leaderboard', {
    params: { limit, offset },
  })
  return data
}

/** GET /leaderboard/season — сезонный рейтинг по season_xp */
export async function fetchLeaderboardSeason(params = {}) {
  const { limit = 100, offset = 0 } = params
  const { data } = await http.get('/leaderboard/season', {
    params: { limit, offset },
  })
  return data
}

