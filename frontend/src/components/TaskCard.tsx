import { useRef, useEffect, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '../types';
import { taskApi } from '../api/taskApi';

interface TaskCardProps {
  task: Task;
  onOpen: (task: Task) => void;
  onDelete: (task: Task) => void;
  onTitleUpdated: (task: Task) => void;
}

function TaskCard({ task, onOpen, onDelete, onTitleUpdated }: TaskCardProps) {
  const dragOccurred = useRef(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(task.title);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  useEffect(() => {
    if (isDragging) {
      dragOccurred.current = true;
      setEditingTitle(false);
      setTitleValue(task.title);
    }
  }, [isDragging, task.title]);

  // Sync title when task changes (e.g. after save from modal)
  useEffect(() => {
    if (!editingTitle) setTitleValue(task.title);
  }, [task.title, editingTitle]);

  useEffect(() => {
    if (editingTitle) titleInputRef.current?.focus();
  }, [editingTitle]);

  const handleCardClick = () => {
    if (dragOccurred.current) { dragOccurred.current = false; return; }
    if (editingTitle) return;
    onOpen(task);
  };

  const handleTitleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (dragOccurred.current) { dragOccurred.current = false; return; }
    setEditingTitle(true);
  };

  const saveTitle = async () => {
    const trimmed = titleValue.trim();
    if (!trimmed || trimmed === task.title) { cancelEdit(); return; }
    const response = await taskApi.update(task.id, { title: trimmed });
    setEditingTitle(false);
    onTitleUpdated(response.data);
  };

  const cancelEdit = () => {
    setTitleValue(task.title);
    setEditingTitle(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); saveTitle(); }
    if (e.key === 'Escape') cancelEdit();
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const priorityClass = `priority-${task.priority.toLowerCase()}`;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-card ${priorityClass}`}
      onClick={handleCardClick}
      {...attributes}
      {...listeners}
    >
      <div className="task-card-content">
        <div className="task-card-header">
          {editingTitle ? (
            <input
              ref={titleInputRef}
              className="task-title-input"
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              onKeyDown={(e) => { e.stopPropagation(); handleTitleKeyDown(e); }}
              onBlur={cancelEdit}
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
            />
          ) : (
            <h4
              className="task-title"
              onClick={handleTitleClick}
              title="Click to edit title"
            >
              {task.title}
            </h4>
          )}
          <div className="task-card-header-right">
            <span className="priority-badge">{task.priority}</span>
            <button
              className="task-delete-btn"
              onClick={(e) => { e.stopPropagation(); onDelete(task); }}
              title="Delete task"
            >
              ✕
            </button>
          </div>
        </div>
        {task.description && (
          <p className="task-description">{task.description}</p>
        )}
        {task.dueDate && (
          <p className="task-due-date">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
        )}
      </div>
    </div>
  );
}

export default TaskCard;
