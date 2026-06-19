import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '@/services/dashboard'
import { QUERY_KEYS } from '@/constants'

export function useDashboard() {
  return useQuery({
    queryKey: [QUERY_KEYS.dashboard],
    queryFn: () => dashboardApi.summary(),
    staleTime: 15_000,
  })
}
