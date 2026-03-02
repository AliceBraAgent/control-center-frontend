import { useMutation } from '@tanstack/react-query'
import type { Shipment } from '@/types'
import * as api from '@/api/client'

export function useCalculateRoute() {
  return useMutation({
    mutationFn: (shipment: Shipment) => api.calculateRoute(shipment),
  })
}
