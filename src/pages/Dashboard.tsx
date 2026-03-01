import { useMemo } from "react";
import { BarChart3, TrendingUp, Users, ClipboardList } from "lucide-react";
import { spacesApi, tasksApi } from "@/api";
import { useAsync } from "@/hooks/use-async";

export default function Dashboard() {
  const { data: spaces } = useAsync(() => spacesApi.list(), []);
  const { data: tasks } = useAsync(() => tasksApi.list(), []);

  const stats = useMemo(() => {
    const totalTasks = tasks?.length ?? 0;
    const doneTasks = tasks?.filter((t) => t.status === "done").length ?? 0;
    const openTasks = totalTasks - doneTasks;
    const completionRate =
      totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    return [
      {
        label: "Active Spaces",
        value: String(spaces?.length ?? 0),
        icon: Users,
        change: "Total workspaces",
      },
      {
        label: "Open Tasks",
        value: String(openTasks),
        icon: ClipboardList,
        change: `${doneTasks} completed`,
      },
      {
        label: "Completion Rate",
        value: `${completionRate}%`,
        icon: TrendingUp,
        change: `${doneTasks} of ${totalTasks} tasks`,
      },
      {
        label: "Documents",
        value: String(
          spaces?.reduce((sum, s) => sum + s.documentCount, 0) ?? 0,
        ),
        icon: BarChart3,
        change: "Across all spaces",
      },
    ];
  }, [spaces, tasks]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome to the BRABENDER Control Center.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border bg-card p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </span>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-2 text-2xl font-bold">{stat.value}</div>
            <p className="mt-1 text-xs text-muted-foreground">{stat.change}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>No recent activity to display.</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>Configure your workspace to get started.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
