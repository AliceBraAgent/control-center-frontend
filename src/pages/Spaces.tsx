import { FolderOpen } from "lucide-react"

export default function Spaces() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Spaces</h1>
        <p className="text-muted-foreground mt-1">
          Manage your data spaces and collaborative workspaces.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 p-16">
        <FolderOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold">No spaces yet</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Create your first space to organize data and processes.
        </p>
      </div>
    </div>
  )
}
