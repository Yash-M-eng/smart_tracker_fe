import { apiDelete, apiGet, apiPatch, apiPost } from "../api/client";
import type { Task } from "./tasks.store";

type BackendTask = {
  _id: string;
  title: string;
  description?: string;
  dueDate?: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

type GetTasksResponse = {
  success: true;
  tasks: BackendTask[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

type CreateTaskResponse = {
  success: true;
  task: BackendTask;
};

type UpdateTaskResponse = {
  success: true;
  task: BackendTask;
};

type DeleteTaskResponse = {
  success: true;
  message: string;
};

function mapTask(t: BackendTask): Task {
  return {
    id: t._id,
    title: t.title,
    description: t.description ?? "",
    dueDate: t.dueDate ?? t.createdAt,
    isCompleted: t.completed,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

export async function getTasks(params?: { page?: number; limit?: number }): Promise<Task[]> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 50;
  const res = await apiGet<GetTasksResponse>(`/api/tasks?page=${page}&limit=${limit}`);
  return res.tasks.map(mapTask);
}

export async function createTask(input: { title: string; description?: string; dueDate?: string }): Promise<Task> {
  const res = await apiPost<CreateTaskResponse>("/api/tasks", input);
  return mapTask(res.task);
}

export async function updateTask(
  taskId: string,
  patch: { title?: string; description?: string; dueDate?: string; completed?: boolean },
): Promise<Task> {
  const res = await apiPatch<UpdateTaskResponse>(`/api/tasks/${taskId}`, patch);
  return mapTask(res.task);
}

export async function setTaskCompleted(taskId: string, completed: boolean): Promise<Task> {
  return updateTask(taskId, { completed });
}

export async function deleteTask(taskId: string): Promise<{ message: string }> {
  const res = await apiDelete<DeleteTaskResponse>(`/api/tasks/${taskId}`);
  return { message: res.message };
}

