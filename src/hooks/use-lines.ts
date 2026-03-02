import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { LineCreateDto, LineFilters, LineUpdateDto } from '@/types'
import * as api from '@/api/client'

export function useLines(filters?: LineFilters) {
  return useQuery({
    queryKey: ['lines', filters],
    queryFn: () => api.getLines(filters),
  })
}

export function useLine(id: number | null) {
  return useQuery({
    queryKey: ['lines', id],
    queryFn: () => api.getLine(id!),
    enabled: id !== null,
  })
}

export function useCreateLine() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (dto: LineCreateDto) => api.createLine(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lines'] }),
  })
}

export function useUpdateLine() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: LineUpdateDto }) =>
      api.updateLine(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lines'] }),
  })
}

export function useDeleteLine() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.deleteLine(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lines'] }),
  })
}
