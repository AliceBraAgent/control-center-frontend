import { useState, useMemo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Plus,
  Loader2,
  RefreshCw,
  GripVertical,
  Filter,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { tasksApi, spacesApi } from "@/api";
import type { TaskDto, TaskStatus, SpaceDto } from "@/api/types";
import { useAsync } from "@/hooks/use-async";
import { CreateTaskDialog } from "@/components/tasks/CreateTaskDialog";
import { TaskDetailDialog } from "@/components/tasks/TaskDetailDialog";

// ── Column definitions ──────────────────────────────────────────────────────

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: "idea", label: "Idea", color: "bg-slate-500" },
  { id: "refinement", label: "Refinement", color: "bg-amber-500" },
  { id: "requirement", label: "Requirement", color: "bg-orange-500" },
  { id: "concept", label: "Concept", color: "bg-purple-500" },
  { id: "in_progress", label: "In Progress", color: "bg-blue-500" },
  { id: "review", label: "Review", color: "bg-cyan-500" },
  { id: "done", label: "Done", color: "bg-green-500" },
];

// ── Sortable task card ──────────────────────────────────────────────────────

function SortableTaskCard({
  task,
  spaces,
  onClick,
}: {
  task: TaskDto;
  spaces: SpaceDto[];
  onClick: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const spaceName = spaces.find((s) => s.id === task.spaceId)?.name;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group rounded-lg border bg-card p-3 shadow-sm transition-colors hover:border-primary/30 cursor-pointer"
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        <button
          className="mt-0.5 shrink-0 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity touch-none"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium leading-tight">{task.title}</p>
          <div className="flex items-center gap-2 mt-2">
            {spaceName && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 truncate max-w-[120px]">
                {spaceName}
              </Badge>
            )}
            {task.assignedToId && (
              <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-medium text-primary shrink-0">
                {task.assignedToId.substring(0, 2).toUpperCase()}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Overlay card for dragging
function TaskCardOverlay({ task, spaces }: { task: TaskDto; spaces: SpaceDto[] }) {
  const spaceName = spaces.find((s) => s.id === task.spaceId)?.name;
  return (
    <div className="rounded-lg border bg-card p-3 shadow-lg ring-2 ring-primary/20 w-[250px]">
      <p className="text-sm font-medium">{task.title}</p>
      {spaceName && (
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 mt-2">
          {spaceName}
        </Badge>
      )}
    </div>
  );
}

// ── Kanban column ───────────────────────────────────────────────────────────

function KanbanColumn({
  column,
  tasks,
  spaces,
  onTaskClick,
  onAddTask,
}: {
  column: (typeof COLUMNS)[number];
  tasks: TaskDto[];
  spaces: SpaceDto[];
  onTaskClick: (task: TaskDto) => void;
  onAddTask: (status: TaskStatus) => void;
}) {
  const taskIds = tasks.map((t) => t.id);

  return (
    <div className="flex w-[280px] shrink-0 flex-col rounded-xl border bg-card/30">
      {/* Column header */}
      <div className="flex items-center gap-2 px-3 py-3 border-b">
        <div className={`h-2 w-2 rounded-full ${column.color}`} />
        <span className="text-sm font-semibold">{column.label}</span>
        <Badge variant="secondary" className="ml-auto text-[10px] px-1.5 py-0">
          {tasks.length}
        </Badge>
        <button
          onClick={() => onAddTask(column.id)}
          className="rounded p-0.5 hover:bg-muted transition-colors"
        >
          <Plus className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
      </div>

      {/* Cards */}
      <ScrollArea className="flex-1 p-2">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-2 min-h-[60px]">
            {tasks.map((task) => (
              <SortableTaskCard
                key={task.id}
                task={task}
                spaces={spaces}
                onClick={() => onTaskClick(task)}
              />
            ))}
          </div>
        </SortableContext>
      </ScrollArea>
    </div>
  );
}

// ── Main page ───────────────────────────────────────────────────────────────

export default function Tasks() {
  const [activeTask, setActiveTask] = useState<TaskDto | null>(null);
  const [selectedTask, setSelectedTask] = useState<TaskDto | null>(null);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [createForStatus, setCreateForStatus] = useState<TaskStatus>("idea");
  const [filterSpaceId, setFilterSpaceId] = useState<string>("all");

  const {
    data: tasks,
    loading,
    error,
    refetch,
  } = useAsync(() => tasksApi.list(), []);

  const { data: spaces } = useAsync(() => spacesApi.listAll(), []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const filteredTasks = useMemo(() => {
    if (!tasks) return [];
    if (filterSpaceId === "all") return tasks;
    return tasks.filter((t) => t.spaceId === filterSpaceId);
  }, [tasks, filterSpaceId]);

  const tasksByStatus = useMemo(() => {
    const map: Record<TaskStatus, TaskDto[]> = {
      idea: [],
      refinement: [],
      requirement: [],
      concept: [],
      in_progress: [],
      review: [],
      done: [],
    };
    for (const task of filteredTasks) {
      map[task.status]?.push(task);
    }
    return map;
  }, [filteredTasks]);

  const handleDragStart = (event: DragStartEvent) => {
    const task = filteredTasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const draggedTask = filteredTasks.find((t) => t.id === active.id);
    if (!draggedTask) return;

    // Determine which column we dropped into
    let targetStatus: TaskStatus | null = null;

    // Check if we dropped over another task → use that task's status
    const overTask = filteredTasks.find((t) => t.id === over.id);
    if (overTask) {
      targetStatus = overTask.status;
    }

    // Check if dropped over a column directly
    if (!targetStatus) {
      const col = COLUMNS.find((c) => c.id === over.id);
      if (col) targetStatus = col.id;
    }

    if (targetStatus && targetStatus !== draggedTask.status) {
      try {
        await tasksApi.update(draggedTask.id, {
          title: draggedTask.title,
          description: draggedTask.description,
          status: targetStatus,
          assignedToId: draggedTask.assignedToId,
        });
        refetch();
      } catch {
        // revert on error
      }
    }
  };

  const handleAddTask = (status: TaskStatus) => {
    setCreateForStatus(status);
    setShowCreateTask(true);
  };

  const handleTaskCreated = () => {
    setShowCreateTask(false);
    refetch();
  };

  const handleTaskUpdated = () => {
    setSelectedTask(null);
    refetch();
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground mt-1">
            Track and manage your processes and workflows.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Filter by space */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={filterSpaceId} onValueChange={setFilterSpaceId}>
              <SelectTrigger className="w-[180px] h-8 text-xs">
                <SelectValue placeholder="All spaces" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Spaces</SelectItem>
                {(spaces ?? []).map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button size="sm" variant="outline" onClick={refetch}>
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setCreateForStatus("idea");
              setShowCreateTask(true);
            }}
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            New Task
          </Button>
        </div>
      </div>

      {/* Board */}
      {loading ? (
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-muted-foreground">
          <AlertCircle className="h-8 w-8" />
          <p className="text-sm">Failed to load tasks.</p>
          <p className="text-xs">{error}</p>
          <Button size="sm" variant="outline" onClick={refetch} className="mt-2">
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            Retry
          </Button>
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto pb-4">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="inline-flex gap-3 h-full min-w-max">
              {COLUMNS.map((col) => (
                <KanbanColumn
                  key={col.id}
                  column={col}
                  tasks={tasksByStatus[col.id]}
                  spaces={spaces ?? []}
                  onTaskClick={setSelectedTask}
                  onAddTask={handleAddTask}
                />
              ))}
            </div>

            <DragOverlay>
              {activeTask ? (
                <TaskCardOverlay task={activeTask} spaces={spaces ?? []} />
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      )}

      <CreateTaskDialog
        open={showCreateTask}
        onOpenChange={setShowCreateTask}
        spaces={spaces ?? []}
        defaultStatus={createForStatus}
        onCreated={handleTaskCreated}
      />

      {selectedTask && (
        <TaskDetailDialog
          task={selectedTask}
          spaces={spaces ?? []}
          open={!!selectedTask}
          onOpenChange={(open) => {
            if (!open) setSelectedTask(null);
          }}
          onUpdated={handleTaskUpdated}
        />
      )}
    </div>
  );
}
