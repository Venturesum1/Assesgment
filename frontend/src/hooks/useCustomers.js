import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { customersApi } from '@/services/customers'
import { QUERY_KEYS } from '@/constants'
import toast from 'react-hot-toast'

export function useCustomers(params) {
  return useQuery({
    queryKey: [QUERY_KEYS.customers, params],
    queryFn: () => customersApi.list(params),
  })
}

export function useCustomer(id) {
  return useQuery({
    queryKey: [QUERY_KEYS.customer, id],
    queryFn: () => customersApi.get(id),
    enabled: !!id,
  })
}

export function useCreateCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => customersApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.customers] })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.dashboard] })
      toast.success('Customer created successfully.')
    },
  })
}

export function useDeleteCustomer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => customersApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.customers] })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.dashboard] })
      toast.success('Customer deleted.')
    },
  })
}
