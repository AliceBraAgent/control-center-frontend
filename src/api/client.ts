import axios from 'axios'
import type {
  Hub,
  HubCreateDto,
  Line,
  LineCreateDto,
  LineFilters,
  LineUpdateDto,
  PostalCodeArea,
  PostalCodeAreaCreateDto,
  PostalCodeAreaFilters,
  PostalCodeAreaUpdateDto,
  RoutingResult,
  ScheduleExecution,
  ScheduleFilters,
  Shipment,
} from '@/types'

const api = axios.create({
  baseURL: '/api/v3/routing',
  headers: { 'Content-Type': 'application/json' },
})

// ── Lines ──

export async function getLines(filters?: LineFilters): Promise<Line[]> {
  const { data } = await api.get<Line[]>('/lines', { params: filters })
  return data
}

export async function getLine(id: number): Promise<Line> {
  const { data } = await api.get<Line>(`/lines/${id}`)
  return data
}

export async function createLine(dto: LineCreateDto): Promise<Line> {
  const { data } = await api.post<Line>('/lines', dto)
  return data
}

export async function updateLine(id: number, dto: LineUpdateDto): Promise<Line> {
  const { data } = await api.put<Line>(`/lines/${id}`, dto)
  return data
}

export async function deleteLine(id: number): Promise<void> {
  await api.delete(`/lines/${id}`)
}

// ── Hubs ──

export async function getHubs(): Promise<Hub[]> {
  const { data } = await api.get<Hub[]>('/hubs')
  return data
}

export async function getHub(code: string): Promise<Hub> {
  const { data } = await api.get<Hub>(`/hubs/${code}`)
  return data
}

export async function createHub(dto: HubCreateDto): Promise<Hub> {
  const { data } = await api.post<Hub>('/hubs', dto)
  return data
}

export async function updateHub(code: string, dto: Partial<Hub>): Promise<Hub> {
  const { data } = await api.put<Hub>(`/hubs/${code}`, dto)
  return data
}

export async function deleteHub(code: string): Promise<void> {
  await api.delete(`/hubs/${code}`)
}

// ── Postal Code Areas ──

export async function getPostalCodeAreas(
  filters?: PostalCodeAreaFilters
): Promise<PostalCodeArea[]> {
  const { data } = await api.get<PostalCodeArea[]>('/postal-code-areas', { params: filters })
  return data
}

export async function createPostalCodeArea(
  dto: PostalCodeAreaCreateDto
): Promise<PostalCodeArea> {
  const { data } = await api.post<PostalCodeArea>('/postal-code-areas', dto)
  return data
}

export async function updatePostalCodeArea(
  id: number,
  dto: PostalCodeAreaUpdateDto
): Promise<PostalCodeArea> {
  const { data } = await api.put<PostalCodeArea>(`/postal-code-areas/${id}`, dto)
  return data
}

export async function deletePostalCodeArea(id: number): Promise<void> {
  await api.delete(`/postal-code-areas/${id}`)
}

export async function importPostalCodeAreas(file: File): Promise<{ imported: number }> {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post<{ imported: number }>(
    '/postal-code-areas/import',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  )
  return data
}

// ── Schedules ──

export async function getScheduleExecutions(
  filters?: ScheduleFilters
): Promise<ScheduleExecution[]> {
  const { data } = await api.get<ScheduleExecution[]>('/schedules', { params: filters })
  return data
}

export async function cancelScheduleExecution(
  lineId: number,
  date: string
): Promise<void> {
  await api.post(`/schedules/${lineId}/cancel`, { date })
}

export async function restoreScheduleExecution(
  lineId: number,
  date: string
): Promise<void> {
  await api.post(`/schedules/${lineId}/restore`, { date })
}

// ── Routing ──

export async function calculateRoute(shipment: Shipment): Promise<RoutingResult> {
  const { data } = await api.post<RoutingResult>('/calculate', shipment)
  return data
}
