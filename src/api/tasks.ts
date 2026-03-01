import { api } from "./client";
import type {
  TaskDto,
  CreateTaskRequest,
  UpdateTaskRequest,
} from "./types";

export const tasksApi = {
  list: () => api.get<TaskDto[]>("/tasks"),

  get: (id: string) => api.get<TaskDto>(`/tasks/${id}`),

  create: (data: CreateTaskRequest) =>
    api.post<TaskDto>("/tasks", data),

  update: (id: string, data: UpdateTaskRequest) =>
    api.put<TaskDto>(`/tasks/${id}`, data),

  delete: (id: string) => api.delete(`/tasks/${id}`),
};
