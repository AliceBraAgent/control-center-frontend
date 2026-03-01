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
import { Card } from "@/components/ui/card";
import { dashboardApi } from "@/api";
import { useAsync } from "@/hooks/use-async";

const STATUS_COLORS: Record<string, string> = {
  Idea: "bg-slate-500",
  Refinement: "bg-amber-500",
  Requirement: "bg-orange-500",
  Concept: "bg-purple-500",
  InProgress: "bg-blue-500",
  Review: "bg-cyan-500",
  Done: "bg-green-500",
};

export default function Dashboard() {
  const { data, loading, error } = useAsync(() => dashboardApi.stats(), []);
  const navigate = useNavigate();

  const stats = useMemo(() => {
    if (!data) return [];
    const openTasks = data.totalTasks - data.completedTasks;
    const rate = data.totalTasks > 0 ? Math.round((data.completedTasks / data.totalTasks) * 100) : 0;
    return [
      { label: "Active Spaces", value: String(data.totalSpaces), icon: Users, change: "Total workspaces" },
      { label: "Open Tasks", value: String(openTasks), icon: ClipboardList, change: `${data.completedTasks} completed` },
      { label: "Completion Rate", value: `${rate}%`, icon: TrendingUp, change: `${data.completedTasks} of ${data.totalTasks} tasks` },
      { label: "Documents", value: String(data.totalDocuments), icon: FileText, change: "Across all spaces" },
    ];
  }, [data]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 gap-2 text-destructive">
        <AlertCircle className="h-5 w-5" />
        <p className="text-sm">Failed to load dashboard data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to the BRABENDER Control Center.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-4 bg-card">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="text-3xl font-bold mt-1">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
          </Card>
        ))}
      </div>

      {/* Task Status Breakdown */}
      {data && Object.keys(data.tasksByStatus).length > 0 && (
        <Card className="p-4 bg-card">
          <h3 className="font-semibold mb-3">Tasks by Status</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(data.tasksByStatus).map(([status, count]) => (
              <Badge key={status} variant="secondary" className="text-sm px-3 py-1">
                <span className={`inline-block w-2 h-2 rounded-full mr-2 ${STATUS_COLORS[status] ?? "bg-gray-500"}`} />
                {status}: {count}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <Card className="p-4 bg-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Recent Tasks</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate("/tasks")}>
              View all <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          {data?.recentTasks.length ? (
            <div className="space-y-2">
              {data.recentTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-muted-foreground">{task.spaceName}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${STATUS_COLORS[task.status] ?? "bg-gray-500"}`} />
                    {task.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No recent tasks.</p>
          )}
        </Card>

        {/* Recent Documents */}
        <Card className="p-4 bg-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Recent Documents</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate("/spaces")}>
              View all <ArrowRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
          {data?.recentDocuments.length ? (
            <div className="space-y-2">
              {data.recentDocuments.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{doc.title}</p>
                    <p className="text-xs text-muted-foreground">{doc.spaceName}</p>
                  </div>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No recent documents.</p>
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-4 bg-card">
        <h3 className="font-semibold mb-3">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/spaces")}>
            <FolderPlus className="h-4 w-4 mr-2" /> New Space
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/tasks")}>
            <ListPlus className="h-4 w-4 mr-2" /> New Task
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/spaces")}>
            <BarChart3 className="h-4 w-4 mr-2" /> Browse Spaces
          </Button>
        </div>
      </Card>
    </div>
  );
}
