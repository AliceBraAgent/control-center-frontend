// ── Spaces ──────────────────────────────────────────────────────────────────

export interface SpaceDto {
  id: string;
  name: string;
  description?: string;
  parentSpaceId?: string;
  parentSpaceName?: string;
  childCount: number;
  documentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SpaceDetailDto extends SpaceDto {
  children: SpaceDto[];
  documents: DocumentDto[];
}

export interface SpaceBreadcrumbDto {
  id: string;
  name: string;
}

export interface CreateSpaceRequest {
  name: string;
  description?: string;
  parentSpaceId?: string;
}

export interface SpaceRelationDto {
  id: string;
  sourceSpaceId: string;
  sourceSpaceName: string;
  targetSpaceId: string;
  targetSpaceName: string;
  relationType: string;
  createdAt: string;
}

// ── Documents ───────────────────────────────────────────────────────────────

export type DocumentType =
  | "overview"
  | "concept"
  | "tech-concept"
  | "requirements"
  | "notes";

export interface DocumentDto {
  id: string;
  spaceId: string;
  title: string;
  slug: string;
  content?: string;
  documentType: DocumentType;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface DocumentListDto {
  id: string;
  spaceId: string;
  title: string;
  slug: string;
  documentType: DocumentType;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDocumentRequest {
  title: string;
  content?: string;
  documentType: DocumentType;
  sortOrder?: number;
}

export interface UpdateDocumentRequest {
  title: string;
  content?: string;
  documentType: DocumentType;
  sortOrder?: number;
}

// ── Tasks ───────────────────────────────────────────────────────────────────

export type TaskStatus =
  | "idea"
  | "refinement"
  | "requirement"
  | "concept"
  | "in_progress"
  | "review"
  | "done";

export interface TaskDto {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  spaceId: string;
  assignedToId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  spaceId: string;
  assignedToId?: string;
}

export interface UpdateTaskRequest {
  title: string;
  description?: string;
  status: TaskStatus;
  assignedToId?: string;
}
