import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { tasksApi } from "@/api";
import type { TaskDto, TaskStatus, SpaceDto } from "@/api/types";

const STATUS_OPTIONS: { value: TaskStatus; label: string; color: string }[] = [
  { value: "idea", label: "Idea", color: "bg-slate-500" },
  { value: "refinement", label: "Refinement", color: "bg-amber-500" },
  { value: "requirement", label: "Requirement", color: "bg-orange-500" },
  { value: "concept", label: "Concept", color: "bg-purple-500" },
  { value: "in_progress", label: "In Progress", color: "bg-blue-500" },
  { value: "review", label: "Review", color: "bg-cyan-500" },
  { value: "done", label: "Done", color: "bg-green-500" },
];

interface Props {
  task: TaskDto;
  spaces: SpaceDto[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: () => void;
}

export function TaskDetailDialog({
  task,
  spaces,
  open,
  onOpenChange,
  onUpdated,
}: Props) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const spaceName = spaces.find((s) => s.id === task.spaceId)?.name;

  const handleSave = async () => {
    setSaving(true);
    try {
      await tasksApi.update(task.id, {
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        assignedToId: task.assignedToId,
      });
      onUpdated();
    } catch {
      // TODO: error toast
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await tasksApi.delete(task.id);
      onUpdated();
    } catch {
      // TODO: error toast
    } finally {
      setDeleting(false);
    }
  };

  const currentStatus = STATUS_OPTIONS.find((s) => s.value === (editing ? status : task.status));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg">
              {editing ? "Edit Task" : "Task Details"}
            </DialogTitle>
            {!editing && (
              <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5 mr-1" />
                Edit
              </Button>
            )}
          </div>
        </DialogHeader>

        {editing ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label>Description (markdown)</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                className="font-mono text-sm"
                placeholder="Add task description..."
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as TaskStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${s.color}`} />
                        {s.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-1" />
                )}
                Delete
              </Button>
              <div className="flex-1" />
              <Button
                variant="outline"
                onClick={() => {
                  setTitle(task.title);
                  setDescription(task.description ?? "");
                  setStatus(task.status);
                  setEditing(false);
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={!title.trim() || saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-semibold">{task.title}</h3>
              <div className="flex items-center gap-2 mt-2">
                {currentStatus && (
                  <Badge variant="secondary" className="text-xs">
                    <div
                      className={`h-1.5 w-1.5 rounded-full ${currentStatus.color} mr-1.5`}
                    />
                    {currentStatus.label}
                  </Badge>
                )}
                {spaceName && (
                  <Badge variant="outline" className="text-xs">
                    {spaceName}
                  </Badge>
                )}
              </div>
            </div>

            <Separator />

            {task.description ? (
              <div className="prose prose-invert prose-sm max-w-none prose-headings:text-foreground prose-p:text-foreground/90 prose-a:text-primary prose-code:text-primary prose-code:bg-muted prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {task.description}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No description.
              </p>
            )}

            <Separator />

            <div className="flex gap-4 text-xs text-muted-foreground">
              <span>
                Created {new Date(task.createdAt).toLocaleDateString()}
              </span>
              <span>
                Updated {new Date(task.updatedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
