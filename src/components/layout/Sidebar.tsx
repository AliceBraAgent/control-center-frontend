import { NavLink } from "react-router-dom"
import {
  LayoutDashboard,
  FolderOpen,
  ClipboardList,
  Cog,
  Hexagon,
} from "lucide-react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/spaces", label: "Spaces", icon: FolderOpen },
  { to: "/tasks", label: "Tasks", icon: ClipboardList },
]

const bottomItems = [
  { to: "/settings", label: "Settings", icon: Cog },
]

function SidebarLink({
  to,
  label,
  icon: Icon,
}: {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <NavLink
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            cn(
              "flex h-10 w-10 items-center justify-center rounded-lg transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )
          }
        >
          <Icon className="h-5 w-5" />
        </NavLink>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-16 flex-col items-center border-r bg-card py-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
        <Hexagon className="h-5 w-5" />
      </div>

      <Separator className="my-4 w-8" />

      <nav className="flex flex-1 flex-col items-center gap-2">
        {navItems.map((item) => (
          <SidebarLink key={item.to} {...item} />
        ))}
      </nav>

      <Separator className="my-4 w-8" />

      <div className="flex flex-col items-center gap-2">
        {bottomItems.map((item) => (
          <SidebarLink key={item.to} {...item} />
        ))}
      </div>
    </aside>
  )
}
