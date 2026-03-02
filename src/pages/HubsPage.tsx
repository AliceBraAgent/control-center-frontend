import { useState } from 'react'
import { useHubs, useCreateHub, useUpdateHub, useDeleteHub } from '@/hooks/use-hubs'
import type { Hub } from '@/types'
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
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react'

function emptyHub(): Hub {
  return { code: '', name: '', country: '' }
}

export default function HubsPage() {
  const { data: hubs, isLoading, error } = useHubs()
  const createHub = useCreateHub()
  const updateHub = useUpdateHub()
  const deleteHub = useDeleteHub()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingHub, setEditingHub] = useState<Hub | null>(null)
  const [form, setForm] = useState<Hub>(emptyHub())
  const [deleteConfirm, setDeleteConfirm] = useState<Hub | null>(null)
  const [search, setSearch] = useState('')

  function openCreate() {
    setEditingHub(null)
    setForm(emptyHub())
    setDialogOpen(true)
  }

  function openEdit(hub: Hub) {
    setEditingHub(hub)
    setForm({ ...hub })
    setDialogOpen(true)
  }

  async function handleSave() {
    if (editingHub) {
      await updateHub.mutateAsync({ code: editingHub.code, dto: form })
    } else {
      await createHub.mutateAsync(form)
    }
    setDialogOpen(false)
  }

  async function handleDelete() {
    if (deleteConfirm) {
      await deleteHub.mutateAsync(deleteConfirm.code)
      setDeleteConfirm(null)
    }
  }

  const filtered = hubs?.filter(
    (h) =>
      !search ||
      h.code.toLowerCase().includes(search.toLowerCase()) ||
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.country.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hubs</h1>
          <p className="text-muted-foreground">
            Manage hub locations in the routing network
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" /> New Hub
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Input
          placeholder="Search hubs..."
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
              Failed to load hubs. Please try again.
            </div>
          ) : !filtered?.length ? (
            <div className="p-12 text-center">
              <Building2 className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
              <p className="text-muted-foreground">No hubs found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {search ? 'Try a different search term' : 'Create your first hub to get started'}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Latitude</TableHead>
                  <TableHead>Longitude</TableHead>
                  <TableHead className="w-20" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((hub) => (
                  <TableRow key={hub.code}>
                    <TableCell className="font-mono text-sm">{hub.code}</TableCell>
                    <TableCell>{hub.name}</TableCell>
                    <TableCell>{hub.country}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {hub.location?.latitude?.toFixed(4) ?? '—'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {hub.location?.longitude?.toFixed(4) ?? '—'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(hub)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteConfirm(hub)}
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
            <DialogTitle>{editingHub ? 'Edit Hub' : 'Create Hub'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Code</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                  placeholder="AT-LNZ"
                  disabled={!!editingHub}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Country</Label>
                <Input
                  value={form.country}
                  onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                  placeholder="AT"
                  maxLength={2}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Linz"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Latitude</Label>
                <Input
                  type="number"
                  step="any"
                  value={form.location?.latitude ?? ''}
                  onChange={(e) => {
                    const val = e.target.value
                    setForm((f) => ({
                      ...f,
                      location: val
                        ? {
                            latitude: parseFloat(val),
                            longitude: f.location?.longitude ?? 0,
                          }
                        : undefined,
                    }))
                  }}
                  placeholder="48.3064"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Longitude</Label>
                <Input
                  type="number"
                  step="any"
                  value={form.location?.longitude ?? ''}
                  onChange={(e) => {
                    const val = e.target.value
                    setForm((f) => ({
                      ...f,
                      location: val
                        ? {
                            latitude: f.location?.latitude ?? 0,
                            longitude: parseFloat(val),
                          }
                        : undefined,
                    }))
                  }}
                  placeholder="14.2858"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              onClick={handleSave}
              disabled={createHub.isPending || updateHub.isPending}
            >
              {createHub.isPending || updateHub.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Hub</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete hub{' '}
            <strong>{deleteConfirm?.code}</strong> ({deleteConfirm?.name})? This action
            cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteHub.isPending}
            >
              {deleteHub.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
