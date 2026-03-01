import { api } from "./client";
import type {
  TaskDto,
  CreateTaskRequest,
  UpdateTaskRequest,
  TaskStatus,
} from "./types";

const STATUS_MAP: Record<string, TaskStatus> = {
  idea: "idea",
  refinement: "refinement",
  requirement: "requirement",
  concept: "concept",
  inprogress: "in_progress",
  in_progress: "in_progress",
  review: "review",
  done: "done",
  cancelled: "cancelled",
};

const normalizeStatus = (status: string): TaskStatus =>
  STATUS_MAP[status.toLowerCase()] ?? "idea";

const normalizeTask = (t: TaskDto): TaskDto => ({
  ...t,
  status: normalizeStatus(t.status),
});

const REVERSE_STATUS: Record<TaskStatus, string> = {
  idea: "Idea",
  refinement: "Refinement",
  requirement: "Requirement",
  concept: "Concept",
  in_progress: "InProgress",
  review: "Review",
  done: "Done",
  cancelled: "Cancelled",
};

export const tasksApi = {
  list: async () => {
    const tasks = await api.get<TaskDto[]>("/tasks");
    return tasks.map(normalizeTask);
  },

  get: async (id: string) => {
    const task = await api.get<TaskDto>(`/tasks/${id}`);
    return normalizeTask(task);
  },

  create: async (data: CreateTaskRequest) => {
    const task = await api.post<TaskDto>("/tasks", data);
    return normalizeTask(task);
  },

  update: async (id: string, data: UpdateTaskRequest) => {
    const payload = { ...data, status: REVERSE_STATUS[data.status] ?? data.status };
    const task = await api.put<TaskDto>(`/tasks/${id}`, payload);
    return normalizeTask(task);
  },

  delete: (id: string) => api.delete(`/tasks/${id}`),
};
