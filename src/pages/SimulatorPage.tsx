import { useState } from 'react'
import { useCalculateRoute } from '@/hooks/use-routing'
import type { Item, Location, RoutingOption, Shipment } from '@/types'
import { cn } from '@/lib/utils'
import { format, parseISO } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import {
  Navigation,
  Plus,
  Trash2,
  ArrowRight,
  Clock,
  DollarSign,
  Package,
  MapPin,
  Loader2,
} from 'lucide-react'
import RouteMap from '@/components/RouteMap'

const ATTRIBUTES = [
  'ADR',
  'TAILLIFT_COLLECTION',
  'TAILLIFT_DELIVERY',
  'TEMPERATURE_CONTROLLED',
  'TIRES',
]

const ITEM_TYPES = ['PALLET', 'PACKAGE']

function emptyLocation(): Location {
  return { country: '', postalCode: '', city: '' }
}

function emptyItem(): Item {
  return { amount: 1, type: 'PALLET', weight: 0, volume: 0 }
}

export default function SimulatorPage() {
  const calculateRoute = useCalculateRoute()

  const [origin, setOrigin] = useState<Location>(emptyLocation())
  const [destination, setDestination] = useState<Location>(emptyLocation())
  const [items, setItems] = useState<Item[]>([emptyItem()])
  const [attributes, setAttributes] = useState<string[]>([])
  const [mandateCode, setMandateCode] = useState('')
  const [selectedOption, setSelectedOption] = useState<number>(0)

  function toggleAttribute(attr: string) {
    setAttributes((prev) =>
      prev.includes(attr) ? prev.filter((a) => a !== attr) : [...prev, attr]
    )
  }

  function addItem() {
    setItems((prev) => [...prev, emptyItem()])
  }

  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx))
  }

  function updateItem(idx: number, patch: Partial<Item>) {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const shipment: Shipment = {
      origin,
      destination,
      items,
      attributes,
      mandateCode,
    }
    setSelectedOption(0)
    calculateRoute.mutate(shipment)
  }

  const results = calculateRoute.data?.options ?? []
  const activeOption = results[selectedOption] as RoutingOption | undefined

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Route Simulator</h1>
        <p className="text-muted-foreground">
          Calculate optimal routes through the hub network
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[400px_1fr]">
        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Origin */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-green-600" /> Origin
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Country</Label>
                  <Input
                    value={origin.country}
                    onChange={(e) =>
                      setOrigin((o) => ({ ...o, country: e.target.value }))
                    }
                    placeholder="AT"
                    maxLength={2}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Postal Code</Label>
                  <Input
                    value={origin.postalCode}
                    onChange={(e) =>
                      setOrigin((o) => ({ ...o, postalCode: e.target.value }))
                    }
                    placeholder="4020"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">City</Label>
                <Input
                  value={origin.city}
                  onChange={(e) =>
                    setOrigin((o) => ({ ...o, city: e.target.value }))
                  }
                  placeholder="Linz"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Destination */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-red-600" /> Destination
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Country</Label>
                  <Input
                    value={destination.country}
                    onChange={(e) =>
                      setDestination((d) => ({ ...d, country: e.target.value }))
                    }
                    placeholder="DE"
                    maxLength={2}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Postal Code</Label>
                  <Input
                    value={destination.postalCode}
                    onChange={(e) =>
                      setDestination((d) => ({ ...d, postalCode: e.target.value }))
                    }
                    placeholder="80331"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">City</Label>
                <Input
                  value={destination.city}
                  onChange={(e) =>
                    setDestination((d) => ({ ...d, city: e.target.value }))
                  }
                  placeholder="Munich"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <Package className="h-4 w-4" /> Items
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={addItem}
                >
                  <Plus className="mr-1 h-3 w-3" /> Add
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {items.map((item, idx) => (
                <div key={idx} className="space-y-2 rounded-md border p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      Item {idx + 1}
                    </span>
                    {items.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => removeItem(idx)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Amount</Label>
                      <Input
                        type="number"
                        min={1}
                        value={item.amount}
                        onChange={(e) =>
                          updateItem(idx, { amount: parseInt(e.target.value) || 1 })
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Type</Label>
                      <select
                        value={item.type}
                        onChange={(e) => updateItem(idx, { type: e.target.value })}
                        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                      >
                        {ITEM_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Weight (kg)</Label>
                      <Input
                        type="number"
                        min={0}
                        step="0.1"
                        value={item.weight || ''}
                        onChange={(e) =>
                          updateItem(idx, { weight: parseFloat(e.target.value) || 0 })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Volume (m³)</Label>
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      value={item.volume || ''}
                      onChange={(e) =>
                        updateItem(idx, { volume: parseFloat(e.target.value) || 0 })
                      }
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Attributes & Mandate */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label>Mandate Code</Label>
                <Input
                  value={mandateCode}
                  onChange={(e) => setMandateCode(e.target.value)}
                  placeholder="AT-LNZ"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Attributes</Label>
                <div className="flex flex-wrap gap-2">
                  {ATTRIBUTES.map((attr) => (
                    <label
                      key={attr}
                      className={cn(
                        'flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors',
                        attributes.includes(attr)
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'hover:bg-muted'
                      )}
                    >
                      <Checkbox
                        checked={attributes.includes(attr)}
                        onCheckedChange={() => toggleAttribute(attr)}
                      />
                      {attr}
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            className="w-full"
            disabled={calculateRoute.isPending}
          >
            {calculateRoute.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Calculating...
              </>
            ) : (
              <>
                <Navigation className="mr-2 h-4 w-4" /> Calculate Routes
              </>
            )}
          </Button>
        </form>

        {/* Results */}
        <div className="space-y-4">
          {calculateRoute.isError && (
            <Card className="border-destructive">
              <CardContent className="py-4 text-destructive">
                Route calculation failed. Please check your input and try again.
              </CardContent>
            </Card>
          )}

          {calculateRoute.isSuccess && results.length === 0 && (
            <div className="py-12 text-center">
              <Navigation className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
              <p className="text-muted-foreground">No routes found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                No valid routing options for the given shipment parameters
              </p>
            </div>
          )}

          {results.length > 0 && (
            <>
              {/* Map */}
              <Card>
                <CardContent className="p-0 overflow-hidden rounded-lg">
                  <RouteMap option={activeOption} />
                </CardContent>
              </Card>

              {/* Options list */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-muted-foreground">
                  {results.length} route{results.length !== 1 && 's'} found
                </h3>
                {results.map((option, idx) => (
                  <Card
                    key={idx}
                    className={cn(
                      'cursor-pointer transition-all',
                      idx === selectedOption
                        ? 'ring-2 ring-primary ring-offset-2'
                        : 'hover:shadow-md'
                    )}
                    onClick={() => setSelectedOption(idx)}
                  >
                    <CardContent className="pt-4">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge
                            variant={idx === 0 ? 'default' : 'secondary'}
                          >
                            Option {idx + 1}
                          </Badge>
                          <span className="flex items-center gap-1 text-sm">
                            <DollarSign className="h-3.5 w-3.5" />
                            <strong>{option.totalCost.toFixed(2)}</strong>
                          </span>
                          <span className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="h-3.5 w-3.5" />
                            ETA {format(parseISO(option.eta), 'dd MMM HH:mm')}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {option.legs.length} leg{option.legs.length !== 1 && 's'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {option.legs.map((leg, legIdx) => (
                          <div key={legIdx} className="flex items-center gap-2">
                            {legIdx > 0 && (
                              <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />
                            )}
                            <div className="shrink-0 rounded-md border px-2.5 py-1.5">
                              <div className="flex items-center gap-1.5">
                                <Badge
                                  variant="outline"
                                  className="text-[10px] px-1 py-0"
                                >
                                  {leg.type}
                                </Badge>
                                <span className="text-xs font-mono">
                                  {leg.lineCode}
                                </span>
                              </div>
                              <div className="mt-1 text-[10px] text-muted-foreground">
                                {leg.origin} → {leg.destination}
                              </div>
                              <div className="mt-0.5 flex items-center gap-2 text-[10px]">
                                <span>
                                  {format(parseISO(leg.departureTime), 'HH:mm')} →{' '}
                                  {format(parseISO(leg.arrivalTime), 'HH:mm')}
                                </span>
                                <span className="font-medium">
                                  {leg.cost.toFixed(2)}
                                </span>
                              </div>
                              {leg.partner && (
                                <div className="mt-0.5 text-[10px] text-muted-foreground">
                                  Partner: {leg.partner}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          {!calculateRoute.isSuccess && !calculateRoute.isError && (
            <div className="flex h-full min-h-[400px] items-center justify-center rounded-lg border border-dashed">
              <div className="text-center">
                <Navigation className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
                <p className="text-muted-foreground">
                  Fill in the shipment details and click Calculate
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
