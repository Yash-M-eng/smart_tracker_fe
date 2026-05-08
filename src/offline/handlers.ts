import type { SyncAction } from "./types";


export async function executeSyncAction(action: SyncAction): Promise<void> {
  switch (action.entity) {
    case "task": {
      switch (action.type) {
        case "create":
          // TODO: await apiPost("/tasks", action.payload);
          console.log("[sync] task.create", action.payload.id, action.payload.title);
          return;
        case "update":
          // TODO: await apiPatch(`/tasks/${action.payload.id}`, action.payload.patch);
          console.log("[sync] task.update", action.payload.id, action.payload.patch);
          return;
        case "delete":
          // TODO: await apiDelete(`/tasks/${action.payload.id}`);
          console.log("[sync] task.delete", action.payload.id);
          return;
        case "setCompleted":
          // TODO: await apiPost(`/tasks/${action.payload.id}/complete`, { ... });
          console.log(
            "[sync] task.setCompleted",
            action.payload.id,
            action.payload.isCompleted,
            action.payload.completedAt
          );
          return;
      }
      return;
    }
    case "habit": {
      switch (action.type) {
        case "create":
          // TODO: await apiPost("/habits", action.payload);
          console.log("[sync] habit.create", action.payload.id, action.payload.title);
          return;
        case "update":
          // TODO: await apiPatch(`/habits/${action.payload.id}`, action.payload.patch);
          console.log("[sync] habit.update", action.payload.id, action.payload.patch);
          return;
        case "delete":
          // TODO: await apiDelete(`/habits/${action.payload.id}`);
          console.log("[sync] habit.delete", action.payload.id);
          return;
        case "toggleDay":
          // TODO: await apiPost(`/habits/${action.payload.id}/completions`, {
          //   date: action.payload.date, completed: action.payload.completed
          // });
          console.log(
            "[sync] habit.toggleDay",
            action.payload.id,
            action.payload.date,
            action.payload.completed
          );
          return;
      }
      return;
    }
  }
}
