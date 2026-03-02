// ── Enums ──

export type LineType = 'Collection' | 'Linehaul' | 'Delivery'

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday'

// ── Value Objects ──

export interface GeoPoint {
  latitude: number
  longitude: number
}

export interface Location {
  country: string
  postalCode: string
  city: string
  addressMatchCode?: string
}

// ── Domain Models ──

export interface Hub {
  code: string
  name: string
  country: string
  location?: GeoPoint
}

export interface PostalCodeArea {
  id: number
  country: string
  pattern: string
  subHubCode?: string
}

export interface LineEndpoint {
  hubCode?: string
  postalCodeAreaId?: number
}

export interface ScheduleRule {
  daysOfWeek: DayOfWeek[]
  departureTime?: string
  arrivalTime?: string
  arrivalDayOffset: number
}

export interface Line {
  id: number
  code: string
  type: LineType
  origin: LineEndpoint
  destination: LineEndpoint
  attributes: string[]
  validMandates: string[]
  department: string
  partner?: string
  baseSchedule: ScheduleRule[]
  pricingRef: string
  pricingIncludedInDelivery: boolean
}

export interface ScheduleExecution {
  lineId: number
  lineCode?: string
  date: string
  departureTime: string
  arrivalTime: string
  cancelled: boolean
}

// ── Shipment (Route Simulator Input) ──

export interface Item {
  amount: number
  type: string
  weight: number
  volume: number
  length?: number
  width?: number
  height?: number
}

export interface Shipment {
  origin: Location
  destination: Location
  items: Item[]
  attributes: string[]
  mandateCode: string
}

// ── Routing Result ──

export interface RouteLeg {
  sequence: number
  type: LineType
  lineId: number
  lineCode: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  cost: number
  partner?: string
}

export interface RoutingOption {
  legs: RouteLeg[]
  totalCost: number
  eta: string
  departureTime: string
}

export interface RoutingResult {
  options: RoutingOption[]
}

// ── API Params ──

export interface LineFilters {
  mandate?: string
  type?: LineType
  hub?: string
  department?: string
}

export interface PostalCodeAreaFilters {
  country?: string
  search?: string
}

export interface ScheduleFilters {
  lineId?: number
  from?: string
  to?: string
}

// ── Create/Update DTOs ──

export type LineCreateDto = Omit<Line, 'id'>
export type LineUpdateDto = Partial<LineCreateDto>

export type HubCreateDto = Hub
export type HubUpdateDto = Partial<Hub>

export type PostalCodeAreaCreateDto = Omit<PostalCodeArea, 'id'>
export type PostalCodeAreaUpdateDto = Partial<PostalCodeAreaCreateDto>
