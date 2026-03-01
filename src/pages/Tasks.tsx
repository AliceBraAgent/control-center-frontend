import { ClipboardList } from "lucide-react"

export default function Tasks() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
        <p className="text-muted-foreground mt-1">
          Track and manage your processes and workflows.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 p-16">
        <ClipboardList className="h-12 w-12 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold">No tasks yet</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Tasks from your spaces will appear here.
        </p>
      </div>
    </div>
  )
}
