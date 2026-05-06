import { useState, useEffect, useRef } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import type { DragStartEvent, DragOverEvent, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import type { Task } from '../types';
import { taskApi } from '../api/taskApi';
import TaskCard from './TaskCard';
import CreateTaskForm from './CreateTaskForm';
import TaskDetailModal from './TaskDetailModal';
import UndoToast from './UndoToast';
import InlineTaskCreate from './InlineTaskCreate';

interface PendingDelete {
  task: Task;
  column: ColumnId;
}

const COLUMNS = ['TODO', 'IN_PROGRESS', 'DONE'] as const;
type ColumnId = (typeof COLUMNS)[number];

const COLUMN_LABELS: Record<ColumnId, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
};

const EMPTY_COLUMNS: Record<ColumnId, Task[]> = { TODO: [], IN_PROGRESS: [], DONE: [] };

interface DroppableColumnProps {
  id: ColumnId;
  tasks: Task[];
  onOpen: (task: Task) => void;
  onDelete: (task: Task) => void;
  onTitleUpdated: (task: Task) => void;
  onCreated: () => void;
}

function DroppableColumn({ id, tasks, onOpen, onDelete, onTitleUpdated, onCreated }: DroppableColumnProps) {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className="column">
      <h3>
        {COLUMN_LABELS[id]} <span className="column-count">{tasks.length}</span>
      </h3>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onOpen={onOpen} onDelete={onDelete} onTitleUpdated={onTitleUpdated} />
        ))}
      </SortableContext>
      <InlineTaskCreate columnStatus={id} onCreated={onCreated} />
    </div>
  );
}

function TaskBoard() {
  const [columns, setColumns] = useState<Record<ColumnId, Task[]>>(EMPTY_COLUMNS);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  const columnsRef = useRef<Record<ColumnId, Task[]>>(EMPTY_COLUMNS);

  const applyColumns = (next: Record<ColumnId, Task[]>) => {
    columnsRef.current = next;
    setColumns(next);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor,   { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  const fetchTasks = async () => {
    const response = await taskApi.getAll();
    const grouped: Record<ColumnId, Task[]> = { TODO: [], IN_PROGRESS: [], DONE: [] };
    response.data.forEach((task) => {
      grouped[task.status as ColumnId]?.push(task);
    });
    COLUMNS.forEach((col) => grouped[col].sort((a, b) => a.position - b.position));
    applyColumns(grouped);
  };

  useEffect(() => { fetchTasks(); }, []);

  const findContainer = (id: string): ColumnId | null => {
    if (COLUMNS.includes(id as ColumnId)) return id as ColumnId;
    return COLUMNS.find((col) => columnsRef.current[col].some((t) => t.id === id)) ?? null;
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    const container = findContainer(active.id as string);
    const task = container ? columnsRef.current[container].find((t) => t.id === active.id) : null;
    setActiveTask(task ?? null);
  };

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const activeId = active.id as string;
    const overId = over.id as string;

    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer || activeContainer === overContainer) return;

    const prev = columnsRef.current;
    const activeItems = [...prev[activeContainer]];
    const activeIndex = activeItems.findIndex((t) => t.id === activeId);
    if (activeIndex === -1) return;

    const [moved] = activeItems.splice(activeIndex, 1);
    // *** FIX: update task's status property to match the target column ***
    const movedWithStatus = { ...moved, status: overContainer };
    const overItems = [...prev[overContainer]];
    const overIndex = overItems.findIndex((t) => t.id === overId);
    overItems.splice(overIndex >= 0 ? overIndex : overItems.length, 0, movedWithStatus);

    applyColumns({ ...prev, [activeContainer]: activeItems, [overContainer]: overItems });
  };

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    setActiveTask(null);
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeContainer = findContainer(activeId);
    if (!activeContainer) return;

    const overContainer = findContainer(overId);
    if (!overContainer) return;

    if (activeContainer === overContainer) {
      const items = columnsRef.current[activeContainer];
      const oldIndex = items.findIndex((t) => t.id === activeId);
      const newIndex = items.findIndex((t) => t.id === overId);
      if (newIndex !== -1 && oldIndex !== newIndex) {
        applyColumns({
          ...columnsRef.current,
          [activeContainer]: arrayMove(items, oldIndex, newIndex),
        });
      }
    }

    await persistOrder(columnsRef.current);
  };

  const persistOrder = async (currentColumns: Record<ColumnId, Task[]>) => {
    let globalPos = 0;
    const updates = COLUMNS.flatMap((status) =>
      currentColumns[status].map((task) => ({
        id: task.id,
        status,
        position: globalPos++,
      }))
    );
    await taskApi.reorder(updates);
  };

  // Update task in-place when status is unchanged; move to new column when status changed
  const handleTaskUpdated = (updated: Task) => {
    setSelectedTask(updated);
    applyUpdatedTask(updated);
  };

  // Title-only update from inline edit — must NOT call setSelectedTask (would open modal)
  const handleTitleUpdated = (updated: Task) => {
    applyUpdatedTask(updated);
  };

  const applyUpdatedTask = (updated: Task) => {
    const prev = columnsRef.current;
    const next = { ...prev } as Record<ColumnId, Task[]>;
    const currentColumn = COLUMNS.find((col) => prev[col].some((t) => t.id === updated.id));
    const targetColumn = updated.status as ColumnId;

    if (currentColumn === targetColumn) {
      next[currentColumn] = prev[currentColumn].map((t) => t.id === updated.id ? updated : t);
    } else {
      COLUMNS.forEach((col) => { next[col] = next[col].filter((t) => t.id !== updated.id); });
      next[targetColumn] = [...next[targetColumn], updated];
    }

    applyColumns(next);
    persistOrder(next);
  };

  const handleTaskDeleted = (taskId: string) => {
    setSelectedTask(null);
    const prev = columnsRef.current;
    const next = { ...prev } as Record<ColumnId, Task[]>;
    COLUMNS.forEach((col) => { next[col] = next[col].filter((t) => t.id !== taskId); });
    applyColumns(next);
  };

  const handleDeleteRequest = async (task: Task) => {
    const column = COLUMNS.find((col) => columnsRef.current[col].some((t) => t.id === task.id));
    if (!column) return;
    // Delete immediately — undo will re-create if needed
    await taskApi.delete(task.id);
    handleTaskDeleted(task.id);
    if (selectedTask?.id === task.id) setSelectedTask(null);
    setPendingDelete({ task, column });
  };

  const handleUndoDelete = async () => {
    if (!pendingDelete) return;
    const { task, column } = pendingDelete;
    // Re-create the task in its original column
    const response = await taskApi.create({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: column,
    });
    const prev = columnsRef.current;
    applyColumns({ ...prev, [column]: [...prev[column], response.data] });
    setPendingDelete(null);
  };

  const handleConfirmDelete = () => {
    // Already deleted from DB when the request was made — just clear the toast
    setPendingDelete(null);
  };

  return (
    <div className="task-board">
      <div className="board-header">
        <h2>Tasks</h2>
        <button onClick={() => setShowCreateForm(true)}>+ New Task</button>
      </div>

      <p className="board-scroll-hint">← Swipe to see all columns →</p>

      {showCreateForm && (
        <CreateTaskForm
          onCreated={() => { setShowCreateForm(false); fetchTasks(); }}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="board-columns">
          {COLUMNS.map((col) => (
            <DroppableColumn
              key={col}
              id={col}
              tasks={columns[col]}
              onOpen={setSelectedTask}
              onDelete={handleDeleteRequest}
              onTitleUpdated={handleTitleUpdated}
              onCreated={fetchTasks}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <div className={`task-card priority-${activeTask.priority.toLowerCase()} dragging-overlay`}>
              <div className="task-card-content">
                <div className="task-card-header">
                  <h4>{activeTask.title}</h4>
                  <span className="priority-badge">{activeTask.priority}</span>
                </div>
              </div>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdated={handleTaskUpdated}
          onDeleted={handleTaskDeleted}
        />
      )}

      {pendingDelete && (
        <UndoToast
          message={`"${pendingDelete.task.title}" deleted`}
          onUndo={handleUndoDelete}
          onExpire={handleConfirmDelete}
        />
      )}
    </div>
  );
}

export default TaskBoard;

