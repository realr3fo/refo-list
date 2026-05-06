import { useState, useEffect } from 'react';
import type { Task, UpdateTaskRequest } from '../types';
import { taskApi } from '../api/taskApi';

interface TaskDetailModalProps {
  task: Task;
  onClose: () => void;
  onUpdated: (task: Task) => void;
  onDeleted: (taskId: string) => void;
}

function TaskDetailModal({ task, onClose, onUpdated, onDeleted }: TaskDetailModalProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [status, setStatus] = useState(task.status);
  const [priority, setPriority] = useState(task.priority);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description ?? '');
    setStatus(task.status);
    setPriority(task.priority);
  }, [task.id]); // Only reset form when a DIFFERENT task is opened, not on every save

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSave();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [title, description, status, priority]);

  const handleSave = async () => {
    setSaving(true);
    const request: UpdateTaskRequest = { title, description, status, priority };
    const response = await taskApi.update(task.id, request);
    onUpdated(response.data);
    setSaving(false);
    onClose();
  };

  const handleDelete = async () => {
    if (!confirm(`Delete "${task.title}"?`)) return;
    await taskApi.delete(task.id);
    onDeleted(task.id);
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const priorityColors: Record<string, string> = {
    LOW: '#27ae60',
    MEDIUM: '#f39c12',
    HIGH: '#e67e22',
    URGENT: '#e74c3c',
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal">
        <div className="modal-header">
          <input
            className="modal-title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title"
          />
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="modal-meta">
            <div className="modal-field">
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as Task['status'])}>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div className="modal-field">
              <label>Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Task['priority'])}
                style={{ borderLeftColor: priorityColors[priority] }}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
          </div>

          <div className="modal-field modal-field--full">
            <label>Description</label>
            <textarea
              className="modal-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
            />
          </div>

          {task.dueDate && (
            <div className="modal-field">
              <label>Due Date</label>
              <span className="modal-due-date">
                {new Date(task.dueDate).toLocaleDateString()}
              </span>
            </div>
          )}

          <div className="modal-timestamps">
            <span>Created: {new Date(task.createdAt).toLocaleString()}</span>
            <span>Updated: {new Date(task.updatedAt).toLocaleString()}</span>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-delete" onClick={handleDelete}>Delete</button>
          <div className="modal-footer-right">
            <button className="btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TaskDetailModal;

