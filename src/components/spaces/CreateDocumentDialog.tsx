import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { documentsApi } from "@/api";
import type { DocumentType } from "@/api/types";

const DOC_TYPES: { value: DocumentType; label: string }[] = [
  { value: "overview", label: "Overview" },
  { value: "concept", label: "Concept" },
  { value: "tech-concept", label: "Tech Concept" },
  { value: "requirements", label: "Requirements" },
  { value: "notes", label: "Notes" },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  spaceId: string;
  onCreated: () => void;
}

export function CreateDocumentDialog({
  open,
  onOpenChange,
  spaceId,
  onCreated,
}: Props) {
  const [title, setTitle] = useState("");
  const [documentType, setDocumentType] = useState<DocumentType>("notes");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    try {
      await documentsApi.create(spaceId, {
        title: title.trim(),
        documentType,
        content: "",
      });
      setTitle("");
      setDocumentType("notes");
      onCreated();
    } catch {
      // TODO: error toast
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Document</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="doc-title">Title</Label>
            <Input
              id="doc-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Architecture Overview"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label>Document Type</Label>
            <Select
              value={documentType}
              onValueChange={(v) => setDocumentType(v as DocumentType)}
            >
              <SelectTrigger>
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
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim() || saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
