import { api } from '@/lib/axios'

export const ordersApi = {
  list: (params) =>
    api.get('/orders', { params }).then((r) => r.data),
  get: (id) =>
    api.get(`/orders/${id}`).then((r) => r.data),
  create: (data) =>
    api.post('/orders', data).then((r) => r.data),
  delete: (id) =>
    api.delete(`/orders/${id}`),
}
