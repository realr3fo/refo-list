import api from './client';
import type { Task, CreateTaskRequest, UpdateTaskRequest, ReorderTaskRequest } from '../types';

export const taskApi = {
  getAll: () => api.get<Task[]>('/tasks'),

  getById: (id: string) => {
    return api.get<Task>(`/tasks/${id}`);
  },

  create: (request: CreateTaskRequest) => {
    return api.post<Task>('/tasks', request);
  },

  update: (id: string, request: UpdateTaskRequest) => {
    return api.put<Task>(`/tasks/${id}`, request);
  },

  delete: (id: string) => {
    return api.delete(`/tasks/${id}`);
  },

  reorder: (requests: ReorderTaskRequest[]) => {
    return api.patch('/tasks/reorder', requests);
  },
};
