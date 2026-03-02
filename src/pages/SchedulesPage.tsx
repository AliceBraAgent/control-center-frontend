import { useMemo, useState } from 'react'
import {
  useScheduleExecutions,
  useCancelExecution,
  useRestoreExecution,
} from '@/hooks/use-schedules'
import { useLines } from '@/hooks/use-lines'
import type { ScheduleExecution } from '@/types'
import { cn } from '@/lib/utils'
import {
  addDays,
  startOfWeek,
  endOfWeek,
  format,
  addWeeks,
  subWeeks,
  isSameDay,
  parseISO,
} from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { ChevronLeft, ChevronRight, Calendar, Ban, RotateCcw } from 'lucide-react'

export default function SchedulesPage() {
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 })
  )
  const [lineFilter, setLineFilter] = useState<string>('')
  const [actionExec, setActionExec] = useState<ScheduleExecution | null>(null)

  const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  )

  const filters = {
    from: format(weekStart, 'yyyy-MM-dd'),
    to: format(weekEnd, 'yyyy-MM-dd'),
    ...(lineFilter ? { lineId: parseInt(lineFilter) } : {}),
  }

  const { data: executions, isLoading } = useScheduleExecutions(filters)
  const { data: lines } = useLines()
  const cancelExecution = useCancelExecution()
  const restoreExecution = useRestoreExecution()

  const executionsByDay = useMemo(() => {
    const map = new Map<string, ScheduleExecution[]>()
    weekDays.forEach((d) => map.set(format(d, 'yyyy-MM-dd'), []))
    executions?.forEach((ex) => {
      const key = ex.date.substring(0, 10)
      const list = map.get(key)
      if (list) list.push(ex)
    })
    return map
  }, [executions, weekDays])

  async function handleAction() {
    if (!actionExec) return
    if (actionExec.cancelled) {
      await restoreExecution.mutateAsync({
        lineId: actionExec.lineId,
        date: actionExec.date,
      })
    } else {
      await cancelExecution.mutateAsync({
        lineId: actionExec.lineId,
        date: actionExec.date,
      })
    }
    setActionExec(null)
  }

  function getLineCode(lineId: number) {
    return lines?.find((l) => l.id === lineId)?.code ?? `#${lineId}`
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Schedules</h1>
          <p className="text-muted-foreground">
            Calendar view of line executions — cancel or restore individual dates
          </p>
        </div>
      </div>

      {/* Week navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setWeekStart((w) => subWeeks(w, 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="min-w-[200px] text-center font-medium">
            {format(weekStart, 'dd MMM yyyy')} — {format(weekEnd, 'dd MMM yyyy')}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setWeekStart((w) => addWeeks(w, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))
            }
          >
            Today
          </Button>
        </div>
        <Select
          value={lineFilter}
          onValueChange={(v) => setLineFilter(v === '__all__' ? '' : v)}
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="All lines" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All lines</SelectItem>
            {lines?.map((l) => (
              <SelectItem key={l.id} value={String(l.id)}>
                {l.code}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Calendar grid */}
      {isLoading ? (
        <div className="grid grid-cols-7 gap-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const key = format(day, 'yyyy-MM-dd')
            const dayExecs = executionsByDay.get(key) ?? []
            const isToday = isSameDay(day, new Date())

            return (
              <Card
                key={key}
                className={cn(isToday && 'ring-2 ring-primary ring-offset-2')}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    <span className="text-muted-foreground">
                      {format(day, 'EEE')}
                    </span>{' '}
                    {format(day, 'dd')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  {dayExecs.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No executions</p>
                  ) : (
                    dayExecs.map((ex) => (
                      <button
                        key={`${ex.lineId}-${ex.date}`}
                        onClick={() => setActionExec(ex)}
                        className={cn(
                          'w-full rounded-md px-2 py-1 text-left text-xs transition-colors',
                          ex.cancelled
                            ? 'bg-destructive/10 text-destructive line-through'
                            : 'bg-primary/10 text-primary hover:bg-primary/20'
                        )}
                      >
                        <div className="font-medium">{getLineCode(ex.lineId)}</div>
                        {ex.departureTime && (
                          <div className="text-[10px] opacity-70">
                            {format(parseISO(ex.departureTime), 'HH:mm')}
                            {ex.arrivalTime &&
                              ` → ${format(parseISO(ex.arrivalTime), 'HH:mm')}`}
                          </div>
                        )}
                      </button>
                    ))
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {!isLoading && !executions?.length && (
        <div className="py-12 text-center">
          <Calendar className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
          <p className="text-muted-foreground">No schedule executions for this week</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Select a different week or line filter
          </p>
        </div>
      )}

      {/* Cancel / Restore Dialog */}
      <Dialog open={!!actionExec} onOpenChange={() => setActionExec(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionExec?.cancelled ? 'Restore Execution' : 'Cancel Execution'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="flex items-center gap-3">
              <Badge variant={actionExec?.cancelled ? 'destructive' : 'default'}>
                {actionExec?.cancelled ? 'Cancelled' : 'Active'}
              </Badge>
              <span className="font-mono text-sm">
                {actionExec && getLineCode(actionExec.lineId)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {actionExec?.cancelled
                ? 'This will restore the execution and mark it as active.'
                : 'This will cancel the scheduled execution for this date.'}
            </p>
            <p className="text-sm">
              Date:{' '}
              <strong>
                {actionExec?.date &&
                  format(parseISO(actionExec.date), 'EEEE, dd MMM yyyy')}
              </strong>
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionExec(null)}>
              Close
            </Button>
            <Button
              variant={actionExec?.cancelled ? 'default' : 'destructive'}
              onClick={handleAction}
              disabled={cancelExecution.isPending || restoreExecution.isPending}
            >
              {actionExec?.cancelled ? (
                <>
                  <RotateCcw className="mr-2 h-4 w-4" /> Restore
                </>
              ) : (
                <>
                  <Ban className="mr-2 h-4 w-4" /> Cancel
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
