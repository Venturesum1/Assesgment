import { api } from '@/lib/axios'

export const productsApi = {
  list: (params) =>
    api.get('/products', { params }).then((r) => r.data),
  get: (id) =>
    api.get(`/products/${id}`).then((r) => r.data),
  create: (data) =>
    api.post('/products', data).then((r) => r.data),
  update: (id, data) =>
    api.put(`/products/${id}`, data).then((r) => r.data),
  delete: (id) =>
    api.delete(`/products/${id}`),
}
