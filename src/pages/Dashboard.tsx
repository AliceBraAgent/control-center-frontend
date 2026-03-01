import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  TrendingUp,
  Users,
  ClipboardList,
  FolderPlus,
  ListPlus,
  ArrowRight,
  FileText,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { spacesApi, tasksApi } from "@/api";
import type { TaskDto, SpaceDto } from "@/api/types";
import { useAsync } from "@/hooks/use-async";

const STATUS_COLORS: Record<string, string> = {
  idea: "bg-slate-500",
  refinement: "bg-amber-500",
  requirement: "bg-orange-500",
  concept: "bg-purple-500",
  in_progress: "bg-blue-500",
  review: "bg-cyan-500",
  done: "bg-green-500",
};

const STATUS_LABELS: Record<string, string> = {
  idea: "Idea",
  refinement: "Refinement",
  requirement: "Requirement",
  concept: "Concept",
  in_progress: "In Progress",
  review: "Review",
  done: "Done",
};

export default function Dashboard() {
  const {
    data: allSpaces,
    loading: spacesLoading,
    error: spacesError,
  } = useAsync(() => spacesApi.listAll(), []);
  const {
    data: tasks,
    loading: tasksLoading,
    error: tasksError,
  } = useAsync(() => tasksApi.list(), []);

  const navigate = useNavigate();

  const loading = spacesLoading || tasksLoading;
  const error = spacesError || tasksError;

  const stats = useMemo(() => {
    const totalSpaces = allSpaces?.length ?? 0;
    const totalTasks = tasks?.length ?? 0;
    const doneTasks = tasks?.filter((t) => t.status === "done").length ?? 0;
    const openTasks = totalTasks - doneTasks;
    const completionRate =
      totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const totalDocs =
      allSpaces?.reduce((sum, s) => sum + s.documentCount, 0) ?? 0;

    return [
      {
        label: "Active Spaces",
        value: String(totalSpaces),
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
        value: String(totalDocs),
        icon: BarChart3,
        change: "Across all spaces",
      },
    ];
  }, [allSpaces, tasks]);

  const recentTasks = useMemo(() => {
    if (!tasks) return [];
    return [...tasks]
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      )
      .slice(0, 5);
  }, [tasks]);

  const spaceMap = useMemo(() => {
    const map: Record<string, SpaceDto> = {};
    for (const s of allSpaces ?? []) map[s.id] = s;
    return map;
  }, [allSpaces]);

  const getSpaceName = (task: TaskDto) =>
    spaceMap[task.spaceId]?.name ?? "Unknown";

  if (loading) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome to the BRABENDER Control Center.
          </p>
        </div>
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome to the BRABENDER Control Center.
          </p>
        </div>
        <div className="flex h-48 flex-col items-center justify-center gap-2 text-muted-foreground">
          <AlertCircle className="h-8 w-8" />
          <p className="text-sm">Failed to load dashboard data.</p>
          <p className="text-xs">{error}</p>
        </div>
      </div>
    );
  }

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
        {/* Recent Activity */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Recent Activity</h3>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => navigate("/tasks")}
            >
              View all
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
          {recentTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No recent activity to display.
            </p>
          ) : (
            <div className="space-y-1">
              {recentTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent cursor-pointer"
                  onClick={() => navigate("/tasks")}
                >
                  <div
                    className={`h-2 w-2 rounded-full shrink-0 ${STATUS_COLORS[task.status] ?? "bg-gray-500"}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {getSpaceName(task)} &middot;{" "}
                      {new Date(task.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge
                    variant="secondary"
                    className="text-[10px] px-1.5 py-0 shrink-0"
                  >
                    {STATUS_LABELS[task.status] ?? task.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="font-semibold mb-4">Quick Actions</h3>
          <div className="grid gap-3">
            <Button
              variant="outline"
              className="justify-start h-auto py-3 px-4"
              onClick={() => navigate("/spaces")}
            >
              <FolderPlus className="h-4 w-4 mr-3 shrink-0 text-muted-foreground" />
              <div className="text-left">
                <p className="text-sm font-medium">Create New Space</p>
                <p className="text-xs text-muted-foreground">
                  Add a new workspace or project area
                </p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="justify-start h-auto py-3 px-4"
              onClick={() => navigate("/tasks")}
            >
              <ListPlus className="h-4 w-4 mr-3 shrink-0 text-muted-foreground" />
              <div className="text-left">
                <p className="text-sm font-medium">Create New Task</p>
                <p className="text-xs text-muted-foreground">
                  Add a task to the Kanban board
                </p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="justify-start h-auto py-3 px-4"
              onClick={() => navigate("/spaces")}
            >
              <FileText className="h-4 w-4 mr-3 shrink-0 text-muted-foreground" />
              <div className="text-left">
                <p className="text-sm font-medium">Browse Documents</p>
                <p className="text-xs text-muted-foreground">
                  View and edit space documentation
                </p>
              </div>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
