import { useRef, useState } from 'react'
import {
  usePostalCodeAreas,
  useCreatePostalCodeArea,
  useUpdatePostalCodeArea,
  useDeletePostalCodeArea,
  useImportPostalCodeAreas,
} from '@/hooks/use-postal-code-areas'
import type { PostalCodeArea, PostalCodeAreaCreateDto } from '@/types'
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
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import { Plus, Pencil, Trash2, Upload, Mail } from 'lucide-react'

const COUNTRIES = ['AT', 'DE', 'CH', 'IT', 'FR', 'NL', 'BE', 'CZ', 'SK', 'HU', 'PL', 'SI', 'HR', 'RO', 'BG']

function emptyArea(): PostalCodeAreaCreateDto {
  return { country: '', pattern: '' }
}

export default function PostalCodeAreasPage() {
  const [countryFilter, setCountryFilter] = useState('')
  const [search, setSearch] = useState('')

  const filters = {
    ...(countryFilter ? { country: countryFilter } : {}),
    ...(search ? { search } : {}),
  }

  const { data: areas, isLoading, error } = usePostalCodeAreas(filters)
  const createArea = useCreatePostalCodeArea()
  const updateArea = useUpdatePostalCodeArea()
  const deleteArea = useDeletePostalCodeArea()
  const importAreas = useImportPostalCodeAreas()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingArea, setEditingArea] = useState<PostalCodeArea | null>(null)
  const [form, setForm] = useState<PostalCodeAreaCreateDto>(emptyArea())
  const [deleteConfirm, setDeleteConfirm] = useState<PostalCodeArea | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function openCreate() {
    setEditingArea(null)
    setForm(emptyArea())
    setDialogOpen(true)
  }

  function openEdit(area: PostalCodeArea) {
    setEditingArea(area)
    setForm({ country: area.country, pattern: area.pattern, subHubCode: area.subHubCode })
    setDialogOpen(true)
  }

  async function handleSave() {
    if (editingArea) {
      await updateArea.mutateAsync({ id: editingArea.id, dto: form })
    } else {
      await createArea.mutateAsync(form)
    }
    setDialogOpen(false)
  }

  async function handleDelete() {
    if (deleteConfirm) {
      await deleteArea.mutateAsync(deleteConfirm.id)
      setDeleteConfirm(null)
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      await importAreas.mutateAsync(file)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Postal Code Areas</h1>
          <p className="text-muted-foreground">
            Manage postal code patterns and sub-hub assignments
          </p>
        </div>
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={handleImport}
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={importAreas.isPending}
          >
            <Upload className="mr-2 h-4 w-4" />
            {importAreas.isPending ? 'Importing...' : 'Import CSV'}
          </Button>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" /> New Area
          </Button>
        </div>
      </div>

      {importAreas.isSuccess && (
        <Card>
          <CardContent className="py-3 text-sm text-green-700 bg-green-50">
            Successfully imported {importAreas.data.imported} postal code areas.
          </CardContent>
        </Card>
      )}

      <div className="flex items-center gap-4">
        <Select
          value={countryFilter}
          onValueChange={(v) => setCountryFilter(v === '__all__' ? '' : v)}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All countries" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All countries</SelectItem>
            {COUNTRIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          placeholder="Search patterns..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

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
              Failed to load postal code areas. Please try again.
            </div>
          ) : !areas?.length ? (
            <div className="p-12 text-center">
              <Mail className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
              <p className="text-muted-foreground">No postal code areas found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Import a CSV or create one manually
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Pattern</TableHead>
                  <TableHead>Sub-Hub</TableHead>
                  <TableHead className="w-20" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {areas.map((area) => (
                  <TableRow key={area.id}>
                    <TableCell className="text-sm text-muted-foreground">
                      {area.id}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{area.country}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{area.pattern}</TableCell>
                    <TableCell className="text-sm">
                      {area.subHubCode ?? (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(area)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteConfirm(area)}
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingArea ? 'Edit Postal Code Area' : 'Create Postal Code Area'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1.5">
              <Label>Country</Label>
              <Select
                value={form.country}
                onValueChange={(v) => setForm((f) => ({ ...f, country: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Pattern (Regex)</Label>
              <Input
                value={form.pattern}
                onChange={(e) => setForm((f) => ({ ...f, pattern: e.target.value }))}
                placeholder='e.g. 4.*'
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">
                Regular expression to match postal codes, e.g. &quot;4.*&quot; matches all
                codes starting with 4
              </p>
            </div>
            <div className="space-y-1.5">
              <Label>Sub-Hub Code</Label>
              <Input
                value={form.subHubCode ?? ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    subHubCode: e.target.value || undefined,
                  }))
                }
                placeholder="Optional"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              onClick={handleSave}
              disabled={createArea.isPending || updateArea.isPending}
            >
              {createArea.isPending || updateArea.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Postal Code Area</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete area #{deleteConfirm?.id} (
            {deleteConfirm?.country} — {deleteConfirm?.pattern})? This action cannot be
            undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteArea.isPending}
            >
              {deleteArea.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
