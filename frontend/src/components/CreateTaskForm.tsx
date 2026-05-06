import { useState } from 'react';
import { taskApi } from '../api/taskApi';
import type { CreateTaskRequest } from '../types';

interface CreateTaskFormProps {
  defaultStatus?: string;
  onCreated: () => void;
  onCancel: () => void;
}

function CreateTaskForm({ defaultStatus = 'TODO', onCreated, onCancel }: CreateTaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const request: CreateTaskRequest = { title, description, priority, status: defaultStatus };
    await taskApi.create(request);
    onCreated();
  };

  return (
    <form className="create-task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <select value={priority} onChange={(e) => setPriority(e.target.value)}>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
        <option value="URGENT">Urgent</option>
      </select>
      <div className="form-actions">
        <button type="submit">Create Task</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default CreateTaskForm;
