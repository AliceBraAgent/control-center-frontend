import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  PostalCodeAreaCreateDto,
  PostalCodeAreaFilters,
  PostalCodeAreaUpdateDto,
} from '@/types'
import * as api from '@/api/client'

export function usePostalCodeAreas(filters?: PostalCodeAreaFilters) {
  return useQuery({
    queryKey: ['postal-code-areas', filters],
    queryFn: () => api.getPostalCodeAreas(filters),
  })
}

export function useCreatePostalCodeArea() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (dto: PostalCodeAreaCreateDto) => api.createPostalCodeArea(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['postal-code-areas'] }),
  })
}

export function useUpdatePostalCodeArea() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: PostalCodeAreaUpdateDto }) =>
      api.updatePostalCodeArea(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['postal-code-areas'] }),
  })
}

export function useDeletePostalCodeArea() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.deletePostalCodeArea(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['postal-code-areas'] }),
  })
}

export function useImportPostalCodeAreas() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => api.importPostalCodeAreas(file),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['postal-code-areas'] }),
  })
}
