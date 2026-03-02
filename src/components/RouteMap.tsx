import { useEffect, useMemo, useRef } from 'react'
import type { RoutingOption } from '@/types'
import { useHubs } from '@/hooks/use-hubs'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface RouteMapProps {
  option?: RoutingOption
}

// Default center: Central Europe
const DEFAULT_CENTER: L.LatLngExpression = [48.2, 14.5]
const DEFAULT_ZOOM = 5

export default function RouteMap({ option }: RouteMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const layerGroupRef = useRef<L.LayerGroup | null>(null)
  const { data: hubs } = useHubs()

  const hubMap = useMemo(() => {
    const m = new Map<string, { lat: number; lng: number }>()
    hubs?.forEach((h) => {
      if (h.location) {
        m.set(h.code, { lat: h.location.latitude, lng: h.location.longitude })
      }
    })
    return m
  }, [hubs])

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current).setView(DEFAULT_CENTER, DEFAULT_ZOOM)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map)

    const lg = L.layerGroup().addTo(map)
    mapInstanceRef.current = map
    layerGroupRef.current = lg

    return () => {
      map.remove()
      mapInstanceRef.current = null
      layerGroupRef.current = null
    }
  }, [])

  // Update route visualization
  useEffect(() => {
    const map = mapInstanceRef.current
    const lg = layerGroupRef.current
    if (!map || !lg) return

    lg.clearLayers()

    if (!option?.legs.length) {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM)
      return
    }

    const points: L.LatLngExpression[] = []
    const legColors: Record<string, string> = {
      Collection: '#22c55e',
      Linehaul: '#3b82f6',
      Delivery: '#ef4444',
    }

    for (const leg of option.legs) {
      const originCoord = hubMap.get(leg.origin)
      const destCoord = hubMap.get(leg.destination)

      if (originCoord && destCoord) {
        const from: L.LatLngExpression = [originCoord.lat, originCoord.lng]
        const to: L.LatLngExpression = [destCoord.lat, destCoord.lng]

        if (points.length === 0) points.push(from)
        points.push(to)

        // Draw line
        L.polyline([from, to], {
          color: legColors[leg.type] ?? '#6b7280',
          weight: 3,
          opacity: 0.8,
        }).addTo(lg)

        // Origin marker
        L.circleMarker(from, {
          radius: 6,
          fillColor: legColors[leg.type] ?? '#6b7280',
          fillOpacity: 1,
          color: '#fff',
          weight: 2,
        })
          .bindTooltip(leg.origin, { permanent: false })
          .addTo(lg)

        // Destination marker
        L.circleMarker(to, {
          radius: 6,
          fillColor: legColors[leg.type] ?? '#6b7280',
          fillOpacity: 1,
          color: '#fff',
          weight: 2,
        })
          .bindTooltip(leg.destination, { permanent: false })
          .addTo(lg)
      }
    }

    if (points.length > 1) {
      const bounds = L.latLngBounds(points)
      map.fitBounds(bounds, { padding: [40, 40] })
    }
  }, [option, hubMap])

  return <div ref={mapRef} className="h-[400px] w-full" />
}
