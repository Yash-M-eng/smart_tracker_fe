import { apiDelete, apiGet, apiPatch, apiPost } from "../api/client";
import type { Task } from "./tasks.store";
import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";
import { isOnline } from "../offline/network";
import { offlineQueue } from "../offline/queue";
import { generateActionId, generateEntityId } from "../offline/ids";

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

function readCachedTasks(): Task[] {
  const raw = storage.getString(storageKeys.tasks);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as Task[]) : [];
  } catch {
    return [];
  }
}

function writeCachedTasks(tasks: Task[]) {
  storage.setString(storageKeys.tasks, JSON.stringify(tasks));
}

function nowIso(): string {
  return new Date().toISOString();
}

export async function getTasks(params?: { page?: number; limit?: number }): Promise<Task[]> {
  const online = await isOnline();
  if (!online) {
    return readCachedTasks();
  }

  const page = params?.page ?? 1;
  const limit = params?.limit ?? 50;
  const res = await apiGet<GetTasksResponse>(`/api/tasks?page=${page}&limit=${limit}`);
  const mapped = res.tasks.map(mapTask);
  writeCachedTasks(mapped);
  return mapped;
}

export async function createTask(input: { title: string; description?: string; dueDate?: string }): Promise<Task> {
  const online = await isOnline();
  if (!online) {
    const now = nowIso();
    const local: Task = {
      id: generateEntityId("task"),
      title: input.title.trim(),
      description: input.description?.trim() ?? "",
      dueDate: input.dueDate ?? now,
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
    };
    const next = [local, ...readCachedTasks()];
    writeCachedTasks(next);
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: Date.now(),
      attempts: 0,
      entity: "task",
      type: "create",
      payload: local,
    });
    return local;
  }

  const res = await apiPost<CreateTaskResponse>("/api/tasks", input);
  const mapped = mapTask(res.task);
  writeCachedTasks([mapped, ...readCachedTasks().filter((t) => t.id !== mapped.id)]);
  return mapped;
}

export async function updateTask(
  taskId: string,
  patch: { title?: string; description?: string; dueDate?: string; completed?: boolean },
): Promise<Task> {
  const online = await isOnline();
  if (!online) {
    const cached = readCachedTasks();
    const existing = cached.find((t) => t.id === taskId);
    const updated: Task = {
      ...(existing ?? {
        id: taskId,
        title: "",
        description: "",
        dueDate: nowIso(),
        isCompleted: false,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }),
      title: patch.title ?? existing?.title ?? "",
      description: patch.description ?? existing?.description ?? "",
      dueDate: patch.dueDate ?? existing?.dueDate ?? nowIso(),
      isCompleted: patch.completed ?? existing?.isCompleted ?? false,
      updatedAt: nowIso(),
    };
    writeCachedTasks(cached.map((t) => (t.id === taskId ? updated : t)));
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: Date.now(),
      attempts: 0,
      entity: "task",
      type: "update",
      payload: {
        id: taskId,
        patch: {
          title: patch.title,
          description: patch.description,
          dueDate: patch.dueDate,
          isCompleted: patch.completed,
        },
      },
    });
    return updated;
  }

  const res = await apiPatch<UpdateTaskResponse>(`/api/tasks/${taskId}`, patch);
  const mapped = mapTask(res.task);
  writeCachedTasks(readCachedTasks().map((t) => (t.id === mapped.id ? mapped : t)));
  return mapped;
}

export async function setTaskCompleted(taskId: string, completed: boolean): Promise<Task> {
  return updateTask(taskId, { completed });
}

export async function deleteTask(taskId: string): Promise<{ message: string }> {
  const online = await isOnline();
  if (!online) {
    writeCachedTasks(readCachedTasks().filter((t) => t.id !== taskId));
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: Date.now(),
      attempts: 0,
      entity: "task",
      type: "delete",
      payload: { id: taskId },
    });
    return { message: "Deleted locally (will sync)" };
  }

  const res = await apiDelete<DeleteTaskResponse>(`/api/tasks/${taskId}`);
  writeCachedTasks(readCachedTasks().filter((t) => t.id !== taskId));
  return { message: res.message };
}

