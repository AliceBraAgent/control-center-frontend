import { Cog } from "lucide-react"

export default function Settings() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure your Control Center preferences.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/50 p-16">
        <Cog className="h-12 w-12 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold">Settings</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Application settings will be available here.
        </p>
      </div>
    </div>
  )
}
