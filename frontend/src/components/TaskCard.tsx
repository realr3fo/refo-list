import { useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '../types';

interface TaskCardProps {
  task: Task;
  onOpen: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function TaskCard({ task, onOpen, onDelete }: TaskCardProps) {
  const dragOccurred = useRef(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  useEffect(() => {
    if (isDragging) dragOccurred.current = true;
  }, [isDragging]);

  const handleClick = () => {
    if (dragOccurred.current) {
      dragOccurred.current = false;
      return;
    }
    onOpen(task);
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
      onClick={handleClick}
      {...attributes}
      {...listeners}
    >
      <div className="task-card-content">
        <div className="task-card-header">
          <h4>{task.title}</h4>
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
          <p className="task-due-date">
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </p>
        )}
      </div>
    </div>
  );
}

export default TaskCard;
