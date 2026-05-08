import { useSyncExternalStore } from "react";
import { mmkv, storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  isCompleted: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const SEED_TASKS: Task[] = [
  {
    id: "1",
    title: "Review project proposal",
    description: "Go through the Q3 proposal doc",
    dueDate: new Date().toISOString(),
    isCompleted: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Team standup meeting",
    description: "",
    dueDate: new Date().toISOString(),
    isCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Submit expense report",
    description: "Include all March receipts",
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    isCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "4",
    title: "Update API documentation",
    description: "",
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
    isCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "5",
    title: "Fix login bug on Android",
    description: "Reported by QA team",
    dueDate: new Date(Date.now() - 86400000).toISOString(),
    isCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "6",
    title: "Send client weekly update",
    description: "",
    dueDate: new Date(Date.now() - 86400000 * 3).toISOString(),
    isCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

let cache: Task[] | null = null;

function readFromStorage(): Task[] {
  const raw = storage.getString(storageKeys.tasks);
  if (raw == null) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Task[]) : [];
  } catch {
    return [];
  }
}

function writeToStorage(tasks: Task[]): void {
  storage.setString(storageKeys.tasks, JSON.stringify(tasks));
}

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  dueDate: Date;
}

export const tasksStore = {
  getAll(): Task[] {
    if (cache == null) {
      cache = readFromStorage();
    }
    return cache;
  },
  getById(taskId: string): Task | undefined {
    return tasksStore.getAll().find((t) => t.id === taskId);
  },
  setAll(tasks: Task[]): void {
    cache = tasks;
    writeToStorage(tasks);
  },
  seedIfEmpty(): void {
    if (storage.getString(storageKeys.tasks) == null) {
      tasksStore.setAll(SEED_TASKS);
    }
  },
  add(task: Task): void {
    const next = [task, ...tasksStore.getAll()];
    tasksStore.setAll(next);
  },
  create(input: CreateTaskInput): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: generateId(),
      title: input.title.trim(),
      description: input.description.trim(),
      dueDate: input.dueDate.toISOString(),
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
    };
    tasksStore.add(task);
    return task;
  },
  update(taskId: string, partial: Partial<Omit<Task, "id" | "createdAt">>): Task | undefined {
    const now = new Date().toISOString();
    let updated: Task | undefined;
    const next = tasksStore.getAll().map((t) => {
      if (t.id !== taskId) {
        return t;
      }
      updated = { ...t, ...partial, updatedAt: now };
      return updated;
    });
    tasksStore.setAll(next);
    return updated;
  },
  remove(taskId: string): void {
    const next = tasksStore.getAll().filter((t) => t.id !== taskId);
    tasksStore.setAll(next);
  },
  toggleComplete(taskId: string): void {
    const next = tasksStore.getAll().map((t) =>
      t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
    );
    tasksStore.setAll(next);
  },
  setCompleted(taskId: string, isCompleted: boolean): Task | undefined {
    const now = new Date().toISOString();
    let updated: Task | undefined;
    const next = tasksStore.getAll().map((t) => {
      if (t.id !== taskId) {
        return t;
      }
      updated = {
        ...t,
        isCompleted,
        completedAt: isCompleted ? now : undefined,
        updatedAt: now,
      };
      return updated;
    });
    tasksStore.setAll(next);
    return updated;
  },
};

export function useTasks(): Task[] {
  return useSyncExternalStore(
    (onChange) => {
      const sub = mmkv.addOnValueChangedListener((key) => {
        if (key === storageKeys.tasks) {
          cache = readFromStorage();
          onChange();
        }
      });
      return () => sub.remove();
    },
    () => tasksStore.getAll(),
    () => tasksStore.getAll()
  );
}
