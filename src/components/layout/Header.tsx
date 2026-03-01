import { useLocation } from "react-router-dom"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/spaces": "Spaces",
  "/tasks": "Tasks",
  "/settings": "Settings",
}

export default function Header() {
  const { pathname } = useLocation()
  const title = pageTitles[pathname] ?? "Control Center"

  return (
    <header className="flex h-14 items-center justify-between border-b bg-card px-6">
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        <Separator orientation="vertical" className="h-4" />
        <span className="text-xs text-muted-foreground">
          BRABENDER Control Center
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground hidden sm:inline">
          Admin
        </span>
        <Avatar className="h-8 w-8">
          <AvatarFallback className="text-xs bg-primary text-primary-foreground">
            BA
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
