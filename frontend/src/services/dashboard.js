import { api } from '@/lib/axios'

export const dashboardApi = {
  summary: () =>
    api.get('/dashboard/summary').then((r) => r.data),
}
