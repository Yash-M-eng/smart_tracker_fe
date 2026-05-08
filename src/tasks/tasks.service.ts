import {
  tasksStore,
  type CreateTaskInput,
  type Task,
} from "./tasks.store";
import { offlineQueue } from "../offline/queue";
import { syncRunner } from "../offline/syncRunner";
import { generateActionId } from "../offline/ids";
import type { TaskUpdatePatch } from "../offline/types";

function nowMs(): number {
  return Date.now();
}

export const tasksService = {
  createTask(input: CreateTaskInput): Task {
    const task = tasksStore.create(input);
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: nowMs(),
      attempts: 0,
      entity: "task",
      type: "create",
      payload: task,
    });
    void syncRunner.trigger("task.create");
    return task;
  },

  updateTask(taskId: string, patch: TaskUpdatePatch): Task | undefined {
    const updated = tasksStore.update(taskId, patch);
    if (!updated) {
      return undefined;
    }
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: nowMs(),
      attempts: 0,
      entity: "task",
      type: "update",
      payload: { id: taskId, patch },
    });
    void syncRunner.trigger("task.update");
    return updated;
  },

  deleteTask(taskId: string): void {
    tasksStore.remove(taskId);
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: nowMs(),
      attempts: 0,
      entity: "task",
      type: "delete",
      payload: { id: taskId },
    });
    void syncRunner.trigger("task.delete");
  },

  setCompleted(taskId: string, isCompleted: boolean): Task | undefined {
    const updated = tasksStore.setCompleted(taskId, isCompleted);
    if (!updated) {
      return undefined;
    }
    offlineQueue.enqueue({
      id: generateActionId(),
      createdAt: nowMs(),
      attempts: 0,
      entity: "task",
      type: "setCompleted",
      payload: {
        id: taskId,
        isCompleted,
        completedAt: updated.completedAt ?? null,
      },
    });
    void syncRunner.trigger("task.setCompleted");
    return updated;
  },

  toggleComplete(taskId: string): Task | undefined {
    const before = tasksStore.getById(taskId);
    if (!before) {
      return undefined;
    }
    return tasksService.setCompleted(taskId, !before.isCompleted);
  },
};
