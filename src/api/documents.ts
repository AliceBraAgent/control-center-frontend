import { api } from "./client";
import type {
  DocumentDto,
  DocumentListDto,
  CreateDocumentRequest,
  UpdateDocumentRequest,
} from "./types";

export const documentsApi = {
  list: (spaceId: string) =>
    api.get<DocumentListDto[]>(`/spaces/${spaceId}/documents`),

  get: (spaceId: string, id: string) =>
    api.get<DocumentDto>(`/spaces/${spaceId}/documents/${id}`),

  create: (spaceId: string, data: CreateDocumentRequest) =>
    api.post<DocumentDto>(`/spaces/${spaceId}/documents`, data),

  update: (spaceId: string, id: string, data: UpdateDocumentRequest) =>
    api.put<DocumentDto>(`/spaces/${spaceId}/documents/${id}`, data),

  delete: (spaceId: string, id: string) =>
    api.delete(`/spaces/${spaceId}/documents/${id}`),
};
