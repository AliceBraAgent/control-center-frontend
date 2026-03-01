import { useState, useCallback, useEffect } from "react";
import {
  Folder,
  FolderOpen,
  Plus,
  ChevronRight,
  ChevronDown,
  FileText,
  Loader2,
  FolderTree,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { spacesApi } from "@/api";
import type {
  SpaceDto,
  SpaceBreadcrumbDto,
  DocumentDto,
  DocumentType,
} from "@/api/types";
import { useAsync } from "@/hooks/use-async";
import { CreateSpaceDialog } from "@/components/spaces/CreateSpaceDialog";
import { CreateDocumentDialog } from "@/components/spaces/CreateDocumentDialog";
import { DocumentView } from "@/components/spaces/DocumentView";

// ── Tree node ───────────────────────────────────────────────────────────────

function SpaceTreeNode({
  space,
  level,
  selectedId,
  onSelect,
  autoExpand,
}: {
  space: SpaceDto;
  level: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  autoExpand?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [children, setChildren] = useState<SpaceDto[] | null>(null);
  const [loadingChildren, setLoadingChildren] = useState(false);

  const hasChildren = space.childCount > 0;
  const isSelected = selectedId === space.id;

  // Auto-expand on mount if requested
  useEffect(() => {
    if (autoExpand && hasChildren && children === null && !loadingChildren) {
      setLoadingChildren(true);
      spacesApi
        .getChildren(space.id)
        .then((c) => {
          setChildren(c);
          setExpanded(true);
        })
        .catch(() => {})
        .finally(() => setLoadingChildren(false));
    }
  }, [autoExpand, hasChildren, children, loadingChildren, space.id]);

  const toggleExpand = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasChildren) return;

    if (!expanded && children === null) {
      setLoadingChildren(true);
      try {
        const c = await spacesApi.getChildren(space.id);
        setChildren(c);
      } catch {
        // silently fail
      } finally {
        setLoadingChildren(false);
      }
    }
    setExpanded(!expanded);
  };

  return (
    <div>
      <button
        onClick={() => onSelect(space.id)}
        className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent ${
          isSelected ? "bg-accent text-accent-foreground" : ""
        }`}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
      >
        {hasChildren ? (
          <span
            onClick={toggleExpand}
            className="shrink-0 rounded p-0.5 hover:bg-muted"
          >
            {loadingChildren ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
            ) : expanded ? (
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            )}
          </span>
        ) : (
          <span className="w-[22px] shrink-0" />
        )}
        {hasChildren ? (
          expanded ? (
            <FolderOpen className="h-4 w-4 shrink-0 text-muted-foreground" />
          ) : (
            <Folder className="h-4 w-4 shrink-0 text-muted-foreground" />
          )
        ) : (
          <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
        )}
        <span className="truncate">{space.name}</span>
        {space.documentCount > 0 && (
          <Badge
            variant="secondary"
            className="ml-auto text-[10px] px-1.5 py-0"
          >
            {space.documentCount}
          </Badge>
        )}
      </button>

      {expanded && children && (
        <div>
          {children.map((child) => (
            <SpaceTreeNode
              key={child.id}
              space={child}
              level={level + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              autoExpand={autoExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Detail panel ────────────────────────────────────────────────────────────

const DOC_TYPE_COLORS: Record<DocumentType, string> = {
  overview: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  concept: "bg-green-500/10 text-green-400 border-green-500/20",
  "tech-concept": "bg-purple-500/10 text-purple-400 border-purple-500/20",
  requirements: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  notes: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

function SpaceDetailPanel({
  spaceId,
  onDocumentOpen,
  onRefresh,
  onSelectSpace,
}: {
  spaceId: string;
  onDocumentOpen: (doc: DocumentDto) => void;
  onRefresh: () => void;
  onSelectSpace: (id: string) => void;
}) {
  const [showCreateDoc, setShowCreateDoc] = useState(false);

  const {
    data: detail,
    loading,
    error,
    refetch,
  } = useAsync(() => spacesApi.get(spaceId), [spaceId]);

  const { data: breadcrumbs } = useAsync(
    () => spacesApi.getPath(spaceId),
    [spaceId],
  );

  const handleDocCreated = () => {
    setShowCreateDoc(false);
    refetch();
    onRefresh();
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
        <AlertCircle className="h-8 w-8" />
        <p className="text-sm">Failed to load space.</p>
        {error && <p className="text-xs">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="flex items-center gap-1 px-6 pt-5 text-sm text-muted-foreground flex-wrap">
          {breadcrumbs.map((b: SpaceBreadcrumbDto, i: number) => (
            <span key={b.id} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              <button
                onClick={() => onSelectSpace(b.id)}
                className={`hover:text-foreground transition-colors ${
                  i === breadcrumbs.length - 1
                    ? "text-foreground font-medium"
                    : ""
                }`}
              >
                {b.name}
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Header */}
      <div className="px-6 pt-4 pb-2">
        <h2 className="text-2xl font-bold tracking-tight">{detail.name}</h2>
        {detail.description && (
          <p className="text-muted-foreground mt-1 text-sm">
            {detail.description}
          </p>
        )}
      </div>

      <Separator className="mx-6" />

      <ScrollArea className="flex-1 px-6 py-4">
        {/* Child spaces */}
        {detail.children.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Child Spaces
            </h3>
            <div className="grid gap-2">
              {detail.children.map((child: SpaceDto) => (
                <button
                  key={child.id}
                  onClick={() => onSelectSpace(child.id)}
                  className="flex items-center gap-3 rounded-lg border bg-card/50 p-3 text-left transition-colors hover:bg-accent"
                >
                  <FolderTree className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium">{child.name}</span>
                    {child.description && (
                      <p className="text-xs text-muted-foreground truncate">
                        {child.description}
                      </p>
                    )}
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {child.documentCount} docs
                  </Badge>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Documents */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Documents
            </h3>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowCreateDoc(true)}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Add
            </Button>
          </div>

          {detail.documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
              <FileText className="h-8 w-8 text-muted-foreground/50 mb-2" />
              <p className="text-sm text-muted-foreground">
                No documents yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-2">
              {detail.documents.map((doc: DocumentDto) => (
                <button
                  key={doc.id}
                  onClick={() => onDocumentOpen(doc)}
                  className="flex items-center gap-3 rounded-lg border bg-card/50 p-3 text-left transition-colors hover:bg-accent"
                >
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium">{doc.title}</span>
                    <p className="text-xs text-muted-foreground">
                      {new Date(doc.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs ${DOC_TYPE_COLORS[doc.documentType] ?? ""}`}
                  >
                    {doc.documentType}
                  </Badge>
                </button>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      <CreateDocumentDialog
        open={showCreateDoc}
        onOpenChange={setShowCreateDoc}
        spaceId={spaceId}
        onCreated={handleDocCreated}
      />
    </div>
  );
}

// ── Main page ───────────────────────────────────────────────────────────────

export default function Spaces() {
  const [selectedSpaceId, setSelectedSpaceId] = useState<string | null>(null);
  const [showCreateSpace, setShowCreateSpace] = useState(false);
  const [activeDocument, setActiveDocument] = useState<DocumentDto | null>(
    null,
  );

  const {
    data: spaces,
    loading,
    error,
    refetch,
  } = useAsync(() => spacesApi.list(), []);

  const handleSpaceCreated = () => {
    setShowCreateSpace(false);
    refetch();
  };

  const handleDocumentClose = useCallback(() => {
    setActiveDocument(null);
  }, []);

  // Show document view when a document is active
  if (activeDocument && selectedSpaceId) {
    return (
      <DocumentView
        spaceId={selectedSpaceId}
        document={activeDocument}
        onClose={handleDocumentClose}
      />
    );
  }

  // Root spaces (no parent)
  const rootSpaces = spaces?.filter((s) => !s.parentSpaceId) ?? [];

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-0 pt-0 pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Spaces</h1>
          <p className="text-muted-foreground mt-1">
            Manage your data spaces and collaborative workspaces.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={refetch}>
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" onClick={() => setShowCreateSpace(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            New Space
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 gap-0 overflow-hidden rounded-xl border bg-card/30">
        {/* Tree panel */}
        <div className="w-72 shrink-0 border-r">
          <div className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            All Spaces
          </div>
          <Separator />
          <ScrollArea className="h-[calc(100%-2.5rem)]">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : error ? (
              <div className="flex flex-col items-center py-12 text-center px-4 gap-2">
                <AlertCircle className="h-6 w-6 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Failed to load spaces.
                </p>
              </div>
            ) : rootSpaces.length === 0 ? (
              <div className="flex flex-col items-center py-12 text-center px-4">
                <FolderOpen className="h-8 w-8 text-muted-foreground/50 mb-2" />
                <p className="text-sm text-muted-foreground">
                  No spaces yet.
                </p>
              </div>
            ) : (
              <div className="py-1">
                {rootSpaces.map((space) => (
                  <SpaceTreeNode
                    key={space.id}
                    space={space}
                    level={0}
                    selectedId={selectedSpaceId}
                    onSelect={setSelectedSpaceId}
                    autoExpand
                  />
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Detail panel */}
        <div className="flex-1 min-w-0">
          {selectedSpaceId ? (
            <SpaceDetailPanel
              spaceId={selectedSpaceId}
              onDocumentOpen={setActiveDocument}
              onRefresh={refetch}
              onSelectSpace={setSelectedSpaceId}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
              <FolderOpen className="h-12 w-12 mb-3 opacity-30" />
              <p className="text-sm">Select a space to view details</p>
            </div>
          )}
        </div>
      </div>

      <CreateSpaceDialog
        open={showCreateSpace}
        onOpenChange={setShowCreateSpace}
        spaces={spaces ?? []}
        onCreated={handleSpaceCreated}
      />
    </div>
  );
}
