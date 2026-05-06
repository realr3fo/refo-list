import { useState, useRef, useEffect } from 'react';
import { taskApi } from '../api/taskApi';

interface InlineTaskCreateProps {
  columnStatus: string;
  onCreated: () => void;
}

function InlineTaskCreate({ columnStatus, onCreated }: InlineTaskCreateProps) {
  const [active, setActive] = useState(false);
  const [title, setTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (active) inputRef.current?.focus();
  }, [active]);

  const handleCreate = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    await taskApi.create({ title: trimmed, status: columnStatus });
    setTitle('');
    setActive(false);
    onCreated();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleCreate();
    if (e.key === 'Escape') cancel();
  };

  const cancel = () => {
    setTitle('');
    setActive(false);
  };

  if (!active) {
    return (
      <button className="column-add-btn" onClick={() => setActive(true)}>
        + Add task
      </button>
    );
  }

  return (
    <div className="inline-add-task">
      <input
        ref={inputRef}
        className="inline-add-input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={cancel}
        placeholder="Task name… (Enter to add)"
      />
      <div className="inline-add-actions">
        <button
          className="btn-primary"
          onMouseDown={(e) => { e.preventDefault(); handleCreate(); }}
          disabled={!title.trim()}
        >
          Add
        </button>
        <button className="btn-secondary" onMouseDown={(e) => { e.preventDefault(); cancel(); }}>
          ✕
        </button>
      </div>
    </div>
  );
}

export default InlineTaskCreate;

