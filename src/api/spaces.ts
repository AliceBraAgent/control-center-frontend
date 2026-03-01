import { api } from "./client";
import type {
  SpaceDto,
  SpaceDetailDto,
  SpaceBreadcrumbDto,
  CreateSpaceRequest,
  SpaceRelationDto,
} from "./types";

export const spacesApi = {
  list: () => api.get<SpaceDto[]>("/spaces"),

  get: (id: string) => api.get<SpaceDetailDto>(`/spaces/${id}`),

  create: (data: CreateSpaceRequest) =>
    api.post<SpaceDto>("/spaces", data),

  update: (id: string, data: Partial<CreateSpaceRequest>) =>
    api.put<SpaceDto>(`/spaces/${id}`, data),

  delete: (id: string) => api.delete(`/spaces/${id}`),

  getChildren: (id: string) =>
    api.get<SpaceDto[]>(`/spaces/${id}/children`),

  getPath: (id: string) =>
    api.get<SpaceBreadcrumbDto[]>(`/spaces/${id}/path`),

  getRelations: (id: string) =>
    api.get<SpaceRelationDto[]>(`/spaces/${id}/relations`),

  createRelation: (
    id: string,
    data: { targetSpaceId: string; relationType: string },
  ) => api.post<SpaceRelationDto>(`/spaces/${id}/relations`, data),

  /** Recursively fetch all spaces in the hierarchy (flat list). */
  listAll: async (): Promise<SpaceDto[]> => {
    const roots = await api.get<SpaceDto[]>("/spaces");
    const all: SpaceDto[] = [...roots];
    const fetchChildren = async (spaces: SpaceDto[]) => {
      const withChildren = spaces.filter((s) => s.childCount > 0);
      const batches = await Promise.all(
        withChildren.map((s) => api.get<SpaceDto[]>(`/spaces/${s.id}/children`)),
      );
      for (const children of batches) {
        all.push(...children);
        await fetchChildren(children);
      }
    };
    await fetchChildren(roots);
    return all;
  },
};
