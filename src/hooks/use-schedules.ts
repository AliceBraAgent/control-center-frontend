import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { ScheduleFilters } from '@/types'
import * as api from '@/api/client'

export function useScheduleExecutions(filters?: ScheduleFilters) {
  return useQuery({
    queryKey: ['schedules', filters],
    queryFn: () => api.getScheduleExecutions(filters),
    enabled: !!filters?.from && !!filters?.to,
  })
}

export function useCancelExecution() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ lineId, date }: { lineId: number; date: string }) =>
      api.cancelScheduleExecution(lineId, date),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedules'] }),
  })
}

export function useRestoreExecution() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ lineId, date }: { lineId: number; date: string }) =>
      api.restoreScheduleExecution(lineId, date),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedules'] }),
  })
}
