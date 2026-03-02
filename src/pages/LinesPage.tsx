import { useState } from 'react'
import { useLines, useCreateLine, useUpdateLine, useDeleteLine } from '@/hooks/use-lines'
import { useHubs } from '@/hooks/use-hubs'
import type { Line, LineCreateDto, LineType, ScheduleRule, DayOfWeek } from '@/types'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react'

const LINE_TYPES: LineType[] = ['Collection', 'Linehaul', 'Delivery']
const ATTRIBUTES = ['ADR', 'TAILLIFT', 'TAILLIFT_COLLECTION', 'TAILLIFT_DELIVERY', 'TEMPERATURE_CONTROLLED', 'TIRES']
const DAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const DAY_SHORT: Record<DayOfWeek, string> = {
  Monday: 'Mo', Tuesday: 'Tu', Wednesday: 'We', Thursday: 'Th',
  Friday: 'Fr', Saturday: 'Sa', Sunday: 'Su',
}

function emptyLine(): LineCreateDto {
  return {
    code: '',
    type: 'Linehaul',
    origin: {},
    destination: {},
    attributes: [],
    validMandates: [],
    department: '',
    baseSchedule: [],
    pricingRef: '',
    pricingIncludedInDelivery: false,
  }
}

function emptyScheduleRule(): ScheduleRule {
  return { daysOfWeek: [], departureTime: '', arrivalTime: '', arrivalDayOffset: 0 }
}

export default function LinesPage() {
  const [filters, setFilters] = useState({
    mandate: '',
    type: '' as LineType | '',
    hub: '',
    department: '',
  })

  const queryFilters = {
    ...(filters.mandate ? { mandate: filters.mandate } : {}),
    ...(filters.type ? { type: filters.type as LineType } : {}),
    ...(filters.hub ? { hub: filters.hub } : {}),
    ...(filters.department ? { department: filters.department } : {}),
  }

  const { data: lines, isLoading, error } = useLines(queryFilters)
  const { data: hubs } = useHubs()
  const createLine = useCreateLine()
  const updateLine = useUpdateLine()
  const deleteLine = useDeleteLine()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingLine, setEditingLine] = useState<Line | null>(null)
  const [form, setForm] = useState<LineCreateDto>(emptyLine())
  const [mandateInput, setMandateInput] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<Line | null>(null)

  function openCreate() {
    setEditingLine(null)
    setForm(emptyLine())
    setDialogOpen(true)
  }

  function openEdit(line: Line) {
    setEditingLine(line)
    setForm({
      code: line.code,
      type: line.type,
      origin: line.origin,
      destination: line.destination,
      attributes: [...line.attributes],
      validMandates: [...line.validMandates],
      department: line.department,
      partner: line.partner,
      baseSchedule: line.baseSchedule.map((r) => ({ ...r, daysOfWeek: [...r.daysOfWeek] })),
      pricingRef: line.pricingRef,
      pricingIncludedInDelivery: line.pricingIncludedInDelivery,
    })
    setDialogOpen(true)
  }

  async function handleSave() {
    if (editingLine) {
      await updateLine.mutateAsync({ id: editingLine.id, dto: form })
    } else {
      await createLine.mutateAsync(form)
    }
    setDialogOpen(false)
  }

  async function handleDelete() {
    if (deleteConfirm) {
      await deleteLine.mutateAsync(deleteConfirm.id)
      setDeleteConfirm(null)
    }
  }

  function toggleAttribute(attr: string) {
    setForm((f) => ({
      ...f,
      attributes: f.attributes.includes(attr)
        ? f.attributes.filter((a) => a !== attr)
        : [...f.attributes, attr],
    }))
  }

  function addMandate() {
    const m = mandateInput.trim()
    if (m && !form.validMandates.includes(m)) {
      setForm((f) => ({ ...f, validMandates: [...f.validMandates, m] }))
    }
    setMandateInput('')
  }

  function removeMandate(m: string) {
    setForm((f) => ({ ...f, validMandates: f.validMandates.filter((v) => v !== m) }))
  }

  function addScheduleRule() {
    setForm((f) => ({ ...f, baseSchedule: [...f.baseSchedule, emptyScheduleRule()] }))
  }

  function updateScheduleRule(idx: number, rule: ScheduleRule) {
    setForm((f) => ({
      ...f,
      baseSchedule: f.baseSchedule.map((r, i) => (i === idx ? rule : r)),
    }))
  }

  function removeScheduleRule(idx: number) {
    setForm((f) => ({ ...f, baseSchedule: f.baseSchedule.filter((_, i) => i !== idx) }))
  }

  const hasActiveFilters = filters.mandate || filters.type || filters.hub || filters.department

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Lines</h1>
          <p className="text-muted-foreground">
            Manage collection, linehaul, and delivery lines
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> New Line
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1.5">
              <Label>Mandate</Label>
              <Input
                placeholder="e.g. AT-LNZ"
                value={filters.mandate}
                onChange={(e) => setFilters((f) => ({ ...f, mandate: e.target.value }))}
                className="w-36"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={filters.type}
                onValueChange={(v) =>
                  setFilters((f) => ({ ...f, type: v as LineType | '' }))
                }
              >
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All types</SelectItem>
                  {LINE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Hub</Label>
              <Input
                placeholder="Hub code"
                value={filters.hub}
                onChange={(e) => setFilters((f) => ({ ...f, hub: e.target.value }))}
                className="w-36"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Department</Label>
              <Input
                placeholder="Department"
                value={filters.department}
                onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value }))}
                className="w-36"
              />
            </div>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  setFilters({ mandate: '', type: '', hub: '', department: '' })
                }
              >
                <X className="mr-1 h-3 w-3" /> Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="p-6 text-center text-destructive">
              Failed to load lines. Please try again.
            </div>
          ) : !lines?.length ? (
            <div className="p-12 text-center">
              <Search className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
              <p className="text-muted-foreground">No lines found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {hasActiveFilters
                  ? 'Try adjusting your filters'
                  : 'Create your first line to get started'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Origin</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Attributes</TableHead>
                  <TableHead>Mandates</TableHead>
                  <TableHead className="w-20" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((line) => (
                  <TableRow key={line.id}>
                    <TableCell className="font-mono text-sm">{line.code}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          line.type === 'Collection'
                            ? 'default'
                            : line.type === 'Linehaul'
                              ? 'secondary'
                              : 'outline'
                        }
                      >
                        {line.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {line.origin.hubCode ?? `PCA #${line.origin.postalCodeAreaId}`}
                    </TableCell>
                    <TableCell className="text-sm">
                      {line.destination.hubCode ??
                        `PCA #${line.destination.postalCodeAreaId}`}
                    </TableCell>
                    <TableCell className="text-sm">{line.department}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {line.attributes.map((a) => (
                          <Badge key={a} variant="outline" className="text-xs">
                            {a}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {line.validMandates.slice(0, 3).join(', ')}
                      {line.validMandates.length > 3 &&
                        ` +${line.validMandates.length - 3}`}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(line)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteConfirm(line)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingLine ? 'Edit Line' : 'Create Line'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Code</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                  placeholder="NV AT.LNZ"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Select
                  value={form.type}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, type: v as LineType }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LINE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Origin / Destination */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Origin Hub</Label>
                <Select
                  value={form.origin.hubCode ?? ''}
                  onValueChange={(v) =>
                    setForm((f) => ({
                      ...f,
                      origin: v ? { hubCode: v } : {},
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select hub" />
                  </SelectTrigger>
                  <SelectContent>
                    {hubs?.map((h) => (
                      <SelectItem key={h.code} value={h.code}>
                        {h.code} — {h.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Destination Hub</Label>
                <Select
                  value={form.destination.hubCode ?? ''}
                  onValueChange={(v) =>
                    setForm((f) => ({
                      ...f,
                      destination: v ? { hubCode: v } : {},
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select hub" />
                  </SelectTrigger>
                  <SelectContent>
                    {hubs?.map((h) => (
                      <SelectItem key={h.code} value={h.code}>
                        {h.code} — {h.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Department</Label>
                <Input
                  value={form.department}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, department: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Partner</Label>
                <Input
                  value={form.partner ?? ''}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, partner: e.target.value || undefined }))
                  }
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Pricing Reference</Label>
                <Input
                  value={form.pricingRef}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, pricingRef: e.target.value }))
                  }
                />
              </div>
              <div className="flex items-end gap-2 pb-0.5">
                <Checkbox
                  id="pricingIncl"
                  checked={form.pricingIncludedInDelivery}
                  onCheckedChange={(checked) =>
                    setForm((f) => ({
                      ...f,
                      pricingIncludedInDelivery: checked === true,
                    }))
                  }
                />
                <Label htmlFor="pricingIncl" className="text-sm">
                  Pricing included in delivery
                </Label>
              </div>
            </div>

            {/* Attributes */}
            <div className="space-y-2">
              <Label>Attributes</Label>
              <div className="flex flex-wrap gap-2">
                {ATTRIBUTES.map((attr) => (
                  <label
                    key={attr}
                    className={cn(
                      'flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm transition-colors',
                      form.attributes.includes(attr)
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'hover:bg-muted'
                    )}
                  >
                    <Checkbox
                      checked={form.attributes.includes(attr)}
                      onCheckedChange={() => toggleAttribute(attr)}
                    />
                    {attr}
                  </label>
                ))}
              </div>
            </div>

            {/* Mandates */}
            <div className="space-y-2">
              <Label>Valid Mandates</Label>
              <div className="flex gap-2">
                <Input
                  value={mandateInput}
                  onChange={(e) => setMandateInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addMandate())}
                  placeholder="Add mandate code"
                  className="flex-1"
                />
                <Button type="button" variant="outline" onClick={addMandate}>
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {form.validMandates.map((m) => (
                  <Badge key={m} variant="secondary" className="gap-1">
                    {m}
                    <button
                      type="button"
                      onClick={() => removeMandate(m)}
                      className="ml-0.5 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            {/* Schedule Rules */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Schedule Rules</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addScheduleRule}
                >
                  <Plus className="mr-1 h-3 w-3" /> Add Rule
                </Button>
              </div>
              {form.baseSchedule.map((rule, idx) => (
                <Card key={idx}>
                  <CardContent className="pt-4 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {DAYS.map((day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => {
                            const days = rule.daysOfWeek.includes(day)
                              ? rule.daysOfWeek.filter((d) => d !== day)
                              : [...rule.daysOfWeek, day]
                            updateScheduleRule(idx, { ...rule, daysOfWeek: days })
                          }}
                          className={cn(
                            'rounded-md px-2 py-1 text-xs font-medium transition-colors',
                            rule.daysOfWeek.includes(day)
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground hover:bg-muted/80'
                          )}
                        >
                          {DAY_SHORT[day]}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Departure</Label>
                        <Input
                          type="time"
                          value={rule.departureTime ?? ''}
                          onChange={(e) =>
                            updateScheduleRule(idx, {
                              ...rule,
                              departureTime: e.target.value || undefined,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Arrival</Label>
                        <Input
                          type="time"
                          value={rule.arrivalTime ?? ''}
                          onChange={(e) =>
                            updateScheduleRule(idx, {
                              ...rule,
                              arrivalTime: e.target.value || undefined,
                            })
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Day Offset</Label>
                        <Input
                          type="number"
                          min={0}
                          max={7}
                          value={rule.arrivalDayOffset}
                          onChange={(e) =>
                            updateScheduleRule(idx, {
                              ...rule,
                              arrivalDayOffset: parseInt(e.target.value) || 0,
                            })
                          }
                        />
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => removeScheduleRule(idx)}
                    >
                      <Trash2 className="mr-1 h-3 w-3" /> Remove
                    </Button>
                  </CardContent>
                </Card>
              ))}
              {form.baseSchedule.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No schedule rules. Add one to define when this line operates.
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              onClick={handleSave}
              disabled={createLine.isPending || updateLine.isPending}
            >
              {createLine.isPending || updateLine.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Line</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete line{' '}
            <strong>{deleteConfirm?.code}</strong>? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteLine.isPending}
            >
              {deleteLine.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
