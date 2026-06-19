import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productsApi } from '@/services/products'
import { QUERY_KEYS } from '@/constants'
import toast from 'react-hot-toast'

export function useProducts(params) {
  return useQuery({
    queryKey: [QUERY_KEYS.products, params],
    queryFn: () => productsApi.list(params),
  })
}

export function useProduct(id) {
  return useQuery({
    queryKey: [QUERY_KEYS.product, id],
    queryFn: () => productsApi.get(id),
    enabled: !!id,
  })
}

export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => productsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.products] })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.dashboard] })
      toast.success('Product created successfully.')
    },
  })
}

export function useUpdateProduct(id) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data) => productsApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.products] })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.product, id] })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.dashboard] })
      toast.success('Product updated successfully.')
    },
  })
}

export function useDeleteProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id) => productsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.products] })
      qc.invalidateQueries({ queryKey: [QUERY_KEYS.dashboard] })
      toast.success('Product deleted.')
    },
  })
}
