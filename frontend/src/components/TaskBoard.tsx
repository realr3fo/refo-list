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

// ...existing code...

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
  onAddTask: (columnId: ColumnId) => void;
}

function DroppableColumn({ id, tasks, onOpen, onDelete, onAddTask }: DroppableColumnProps) {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className="column">
      <h3>
        {COLUMN_LABELS[id]} <span className="column-count">{tasks.length}</span>
      </h3>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onOpen={onOpen} onDelete={onDelete} />
        ))}
      </SortableContext>
      <button className="column-add-btn" onClick={() => onAddTask(id)}>+ Add task</button>
    </div>
  );
}

interface TaskBoardProps {}

function TaskBoard({}: TaskBoardProps) {
  const [columns, setColumns] = useState<Record<ColumnId, Task[]>>(EMPTY_COLUMNS);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createInColumn, setCreateInColumn] = useState<ColumnId>('TODO');
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  // Single source of truth ref — always updated synchronously before setColumns
  const columnsRef = useRef<Record<ColumnId, Task[]>>(EMPTY_COLUMNS);

  // Always update the ref first so drag handlers see the latest state immediately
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
    // Sort within each column by position so reload order matches drag order
    COLUMNS.forEach((col) => grouped[col].sort((a, b) => a.position - b.position));
    applyColumns(grouped);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const findContainer = (id: string): ColumnId | null => {
    if (COLUMNS.includes(id as ColumnId)) return id as ColumnId;
    return COLUMNS.find((col) => columnsRef.current[col].some((t) => t.id === id)) ?? null;
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    const container = findContainer(active.id as string);
    const task = container
      ? columnsRef.current[container].find((t) => t.id === active.id)
      : null;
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
    const overItems = [...prev[overContainer]];
    const overIndex = overItems.findIndex((t) => t.id === overId);
    overItems.splice(overIndex >= 0 ? overIndex : overItems.length, 0, moved);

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

    // Same-column reorder: task wasn't moved by onDragOver, so we do it here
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

    // Always persist using the ref — guaranteed to be the latest state
    await persistOrder(columnsRef.current);
  };

  // Use globally-unique positions (not per-column) to avoid sort ties on reload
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

  const handleTaskUpdated = (updated: Task) => {
    setSelectedTask(updated);
    const prev = columnsRef.current;
    const next = { ...prev } as Record<ColumnId, Task[]>;
    COLUMNS.forEach((col) => { next[col] = next[col].filter((t) => t.id !== updated.id); });
    next[updated.status as ColumnId] = [...next[updated.status as ColumnId], updated];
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

  const handleDeleteRequest = (task: Task) => {
    const column = COLUMNS.find((col) => columnsRef.current[col].some((t) => t.id === task.id));
    if (!column) return;
    // Optimistically remove from board
    handleTaskDeleted(task.id);
    if (selectedTask?.id === task.id) setSelectedTask(null);
    setPendingDelete({ task, column });
  };

  const handleUndoDelete = () => {
    if (!pendingDelete) return;
    const { task, column } = pendingDelete;
    const prev = columnsRef.current;
    applyColumns({ ...prev, [column]: [...prev[column], task] });
    setPendingDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    await taskApi.delete(pendingDelete.task.id);
    await persistOrder(columnsRef.current);
    setPendingDelete(null);
  };

  const handleAddTaskInColumn = (columnId: ColumnId) => {
    setCreateInColumn(columnId);
    setShowCreateForm(true);
  };

  return (
    <div className="task-board">
      <div className="board-header">
        <h2>Tasks</h2>
        <button onClick={() => { setCreateInColumn('TODO'); setShowCreateForm(true); }}>+ New Task</button>
      </div>

      <p className="board-scroll-hint">← Swipe to see all columns →</p>

      {showCreateForm && (
        <CreateTaskForm
          defaultStatus={createInColumn}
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
            <DroppableColumn key={col} id={col} tasks={columns[col]} onOpen={setSelectedTask} onDelete={handleDeleteRequest} onAddTask={handleAddTaskInColumn} />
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

