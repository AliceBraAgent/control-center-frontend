import { api } from "./client";

export interface DashboardStats {
  totalSpaces: number;
  totalTasks: number;
  tasksByStatus: Record<string, number>;
  completedTasks: number;
  totalDocuments: number;
  recentTasks: Array<{
    id: string;
    title: string;
    status: string;
    spaceId: string;
    spaceName: string;
    createdAt: string;
  }>;
  recentDocuments: Array<{
    id: string;
    title: string;
    spaceId: string;
    spaceName: string;
    createdAt: string;
  }>;
}

export const dashboardApi = {
  stats: () => api.get<DashboardStats>("/dashboard/stats"),
};
