import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '@/services/orders'
import { QUERY_KEYS } from '@/constants'
import toast from 'react-hot-toast'

export function useOrders(params) {
  return useQuery({
    queryKey: [QUERY_KEYS.orders, params],
    queryFn: () => ordersApi.list(params),
  })
}

export function useOrder(id) {
  return useQuery({
    queryKey: [QUERY_KEYS.order, id],
    queryFn: () => ordersApi.get(id),
    enabled: !!id,
  })
}

export function useCreateOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => ordersApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.orders] })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.products] })  // stock changed
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.dashboard] })
      toast.success('Order created successfully.')
    },
  })
}

export function useDeleteOrder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => ordersApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.orders] })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.dashboard] })
      toast.success('Order deleted.')
    },
  })
}
