import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import db from './db.js';

const router = Router();

interface TaskRow {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  assignee_id: string | null;
  due_date: string | null;
  position: number;
  created_at: string;
  updated_at: string;
}

function toDTO(row: TaskRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    status: row.status,
    priority: row.priority,
    assigneeId: row.assignee_id,
    dueDate: row.due_date,
    position: row.position,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// GET /api/tasks
router.get('/tasks', (_req, res) => {
  const rows = db.prepare('SELECT * FROM tasks ORDER BY position ASC').all() as TaskRow[];
  res.json(rows.map(toDTO));
});

// GET /api/tasks/:id
router.get('/tasks/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id) as TaskRow | undefined;
  if (!row) return res.status(404).json({ error: 'Task not found' });
  res.json(toDTO(row));
});

// POST /api/tasks
router.post('/tasks', (req, res) => {
  const { title, description, priority, status, assigneeId, dueDate } = req.body;
  const id = uuid();
  const now = new Date().toISOString();

  // Position: next in the target status group
  const maxPos = db.prepare('SELECT COALESCE(MAX(position), -1) as max FROM tasks').get() as { max: number };
  const position = maxPos.max + 1;

  db.prepare(`
    INSERT INTO tasks (id, title, description, status, priority, assignee_id, due_date, position, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    title,
    description ?? '',
    status ?? 'TODO',
    priority ?? 'MEDIUM',
    assigneeId ?? null,
    dueDate ?? null,
    position,
    now,
    now
  );

  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as TaskRow;
  res.status(201).json(toDTO(row));
});

// PUT /api/tasks/:id
router.put('/tasks/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id) as TaskRow | undefined;
  if (!existing) return res.status(404).json({ error: 'Task not found' });

  const { title, description, status, priority, assigneeId, dueDate } = req.body;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE tasks
    SET title = ?, description = ?, status = ?, priority = ?, assignee_id = ?, due_date = ?, updated_at = ?
    WHERE id = ?
  `).run(
    title ?? existing.title,
    description ?? existing.description,
    status ?? existing.status,
    priority ?? existing.priority,
    assigneeId !== undefined ? assigneeId : existing.assignee_id,
    dueDate !== undefined ? dueDate : existing.due_date,
    now,
    req.params.id
  );

  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id) as TaskRow;
  res.json(toDTO(row));
});

// PATCH /api/tasks/reorder
router.patch('/tasks/reorder', (req, res) => {
  const updates = req.body as Array<{ id: string; status: string; position: number }>;
  const stmt = db.prepare('UPDATE tasks SET status = ?, position = ?, updated_at = ? WHERE id = ?');
  const now = new Date().toISOString();

  const runAll = db.transaction(() => {
    for (const { id, status, position } of updates) {
      stmt.run(status, position, now, id);
    }
  });
  runAll();

  res.status(204).send();
});

// DELETE /api/tasks/:id
router.delete('/tasks/:id', (req, res) => {
  const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Task not found' });
  res.status(204).send();
});

export default router;

