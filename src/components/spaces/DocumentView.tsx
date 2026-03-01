import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import {
  ArrowLeft,
  Pencil,
  Eye,
  Save,
  X,
  Loader2,
  Columns2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { documentsApi } from "@/api";
import type { DocumentDto, DocumentType } from "@/api/types";
import { useAsync } from "@/hooks/use-async";

const DOC_TYPE_COLORS: Record<DocumentType, string> = {
  overview: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  concept: "bg-green-500/10 text-green-400 border-green-500/20",
  "tech-concept": "bg-purple-500/10 text-purple-400 border-purple-500/20",
  requirements: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  notes: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

const DOC_TYPES: { value: DocumentType; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "concept", label: "Concept" },
  { value: "tech-concept", label: "Tech Concept" },
  { value: "requirements", label: "Requirements" },
  { value: "notes", label: "Notes" },
];

type ViewMode = "view" | "edit" | "split";

interface Props {
  spaceId: string;
  document: DocumentDto;
  onClose: () => void;
}

export function DocumentView({ spaceId, document: initialDoc, onClose }: Props) {
  const { data: doc, loading: docLoading, error: docError, refetch } = useAsync(
    () => documentsApi.get(spaceId, initialDoc.id),
    [spaceId, initialDoc.id],
  );

  const [mode, setMode] = useState<ViewMode>("view");
  const [title, setTitle] = useState(initialDoc.title);
  const [content, setContent] = useState(initialDoc.content ?? "");
  const [docType, setDocType] = useState<DocumentType>(initialDoc.documentType);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Sync when fetched doc arrives
  useEffect(() => {
    if (doc) {
      setTitle(doc.title);
      setContent(doc.content ?? "");
      setDocType(doc.documentType);
    }
  }, [doc]);

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await documentsApi.update(spaceId, initialDoc.id, {
        title,
        content,
        documentType: docType,
      });
      await refetch();
      setMode("view");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (doc) {
      setTitle(doc.title);
      setContent(doc.content ?? "");
      setDocType(doc.documentType);
    }
    setMode("view");
  };

  const isEditing = mode === "edit" || mode === "split";

  const markdownRenderer = (
    <div className="prose prose-invert prose-sm max-w-none prose-headings:text-foreground prose-p:text-foreground/90 prose-a:text-primary prose-strong:text-foreground prose-code:text-primary prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-muted prose-pre:border prose-blockquote:border-primary/50 prose-li:text-foreground/90 prose-th:text-foreground prose-td:text-foreground/90">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeHighlight]}
      >
        {content || "*No content yet.*"}
      </ReactMarkdown>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-3 pb-4">
        <Button size="sm" variant="ghost" onClick={onClose}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>

        <div className="flex-1 min-w-0">
          {isEditing ? (
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-lg font-bold h-9"
            />
          ) : (
            <h1 className="text-2xl font-bold tracking-tight truncate">
              {title}
            </h1>
          )}
        </div>

        {isEditing ? (
          <Select
            value={docType}
            onValueChange={(v) => setDocType(v as DocumentType)}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DOC_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <Badge
            variant="outline"
            className={DOC_TYPE_COLORS[docType] ?? ""}
          >
            {docType}
          </Badge>
        )}

        <div className="flex items-center gap-1">
          {isEditing ? (
            <>
              <Button size="sm" variant="ghost" onClick={handleCancel}>
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-1" />
                )}
                Save
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setMode("split")}
              >
                <Columns2 className="h-4 w-4 mr-1" />
                Split
              </Button>
              <Button size="sm" onClick={() => setMode("edit")}>
                <Pencil className="h-4 w-4 mr-1" />
                Edit
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Save error */}
      {saveError && (
        <div className="mb-2 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {saveError}
        </div>
      )}

      {/* Content area */}
      <div className="flex-1 overflow-hidden rounded-xl border bg-card/30">
        {docLoading && (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {docError && !docLoading && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <p className="text-sm">Failed to load document content.</p>
          </div>
        )}

        {!docLoading && !docError && mode === "view" && (
          <ScrollArea className="h-full p-6">{markdownRenderer}</ScrollArea>
        )}

        {!docLoading && !docError && mode === "edit" && (
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="h-full w-full resize-none rounded-none border-0 bg-transparent p-6 font-mono text-sm focus-visible:ring-0"
            placeholder="Write your markdown content here..."
          />
        )}

        {!docLoading && !docError && mode === "split" && (
          <div className="flex h-full divide-x">
            <div className="flex-1 min-w-0">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="h-full w-full resize-none rounded-none border-0 bg-transparent p-6 font-mono text-sm focus-visible:ring-0"
                placeholder="Write your markdown content here..."
              />
            </div>
            <ScrollArea className="flex-1 min-w-0 p-6">
              <div className="flex items-center gap-2 mb-4 pb-2 border-b text-xs text-muted-foreground">
                <Eye className="h-3.5 w-3.5" />
                Preview
              </div>
              {markdownRenderer}
            </ScrollArea>
          </div>
        )}
      </div>
    </div>
  );
}
