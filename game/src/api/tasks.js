import http from './http'

export async function fetchTasks(params = {}) {
  const { type } = params
  const { data } = await http.get('/tasks', {
    params: {
      ...(type ? { type } : {}),
    },
  })
  return data
}

export async function completeBankTask(taskId) {
  const { data } = await http.post(`/tasks/${taskId}/complete`)
  return data
}

export async function claimTask(taskId) {
  const { data } = await http.post(`/tasks/${taskId}/claim`)
  return data
}

