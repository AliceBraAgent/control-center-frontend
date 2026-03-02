import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { HubCreateDto } from '@/types'
import * as api from '@/api/client'

export function useHubs() {
  return useQuery({
    queryKey: ['hubs'],
    queryFn: api.getHubs,
  })
}

export function useCreateHub() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (dto: HubCreateDto) => api.createHub(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hubs'] }),
  })
}

export function useUpdateHub() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ code, dto }: { code: string; dto: Partial<HubCreateDto> }) =>
      api.updateHub(code, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hubs'] }),
  })
}

export function useDeleteHub() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (code: string) => api.deleteHub(code),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hubs'] }),
  })
}
