import type { Task } from "../tasks/tasks.store";
import type { Habit } from "../utils/habitUtils";

export type SyncEntity = "task" | "habit";

export interface BaseSyncAction {
  id: string;
  createdAt: number;
  attempts: number;
}

export type TaskUpdatePatch = Partial<Omit<Task, "id" | "createdAt">>;
export type HabitUpdatePatch = Partial<Omit<Habit, "id" | "createdAt">>;

export type TaskSyncAction =
  | (BaseSyncAction & {
      entity: "task";
      type: "create";
      payload: Task;
    })
  | (BaseSyncAction & {
      entity: "task";
      type: "update";
      payload: { id: string; patch: TaskUpdatePatch };
    })
  | (BaseSyncAction & {
      entity: "task";
      type: "delete";
      payload: { id: string };
    })
  | (BaseSyncAction & {
      entity: "task";
      type: "setCompleted";
      payload: {
        id: string;
        isCompleted: boolean;
        completedAt: string | null;
      };
    });

export type HabitSyncAction =
  | (BaseSyncAction & {
      entity: "habit";
      type: "create";
      payload: Habit;
    })
  | (BaseSyncAction & {
      entity: "habit";
      type: "update";
      payload: { id: string; patch: HabitUpdatePatch };
    })
  | (BaseSyncAction & {
      entity: "habit";
      type: "delete";
      payload: { id: string };
    })
  | (BaseSyncAction & {
      entity: "habit";
      type: "toggleDay";
      payload: { id: string; date: string; completed: boolean };
    });

export type SyncAction = TaskSyncAction | HabitSyncAction;

export type OfflineAction = SyncAction;
