import { apiPost } from "../api/client";
import type { SyncAction } from "./types";
import { idMap } from "./idMap";

type SyncRequestItem = {
  entity: "task" | "habit";
  action: "create" | "update" | "delete" | "toggle";
  localId?: string;
  serverId?: string;
  data: Record<string, unknown>;
};

type SyncResponseItem = {
  entity: "task" | "habit";
  action: string;
  localId?: string;
  serverId?: string;
  status: "success" | "failed";
  error?: string;
};

type SyncResponse = {
  success: true;
  results: SyncResponseItem[];
};

function mapActionToRequest(action: SyncAction): SyncRequestItem {
  if (action.entity === "task") {
    switch (action.type) {
      case "create":
        return {
          entity: "task",
          action: "create",
          localId: action.payload.id,
          data: {
            title: action.payload.title,
            description: action.payload.description ?? "",
            dueDate: action.payload.dueDate,
            completed: action.payload.isCompleted,
          },
        };
      case "update": {
        const patch: Record<string, unknown> = { ...action.payload.patch };
        if ("isCompleted" in patch) {
          patch.completed = patch.isCompleted;
          delete patch.isCompleted;
        }
        const resolved = idMap.resolve("task", action.payload.id);
        return {
          entity: "task",
          action: "update",
          localId: action.payload.id,
          serverId: resolved === action.payload.id ? undefined : resolved,
          data: patch,
        };
      }
      case "delete":
        {
          const resolved = idMap.resolve("task", action.payload.id);
          return {
          entity: "task",
          action: "delete",
          localId: action.payload.id,
          serverId: resolved === action.payload.id ? undefined : resolved,
          data: {},
          };
        }
      case "setCompleted":
        {
          const resolved = idMap.resolve("task", action.payload.id);
          return {
          entity: "task",
          action: "update",
          localId: action.payload.id,
          serverId: resolved === action.payload.id ? undefined : resolved,
          data: { completed: action.payload.isCompleted },
          };
        }
    }
  }

  // habit
  switch (action.type) {
    case "create":
      return {
        entity: "habit",
        action: "create",
        localId: action.payload.id,
        data: {
          title: action.payload.title,
          description: action.payload.description ?? "",
          frequency: action.payload.frequency ?? "daily",
        },
      };
    case "update":
      {
        const resolved = idMap.resolve("habit", action.payload.id);
        return {
        entity: "habit",
        action: "update",
        localId: action.payload.id,
        serverId: resolved === action.payload.id ? undefined : resolved,
        data: { ...action.payload.patch },
        };
      }
    case "delete":
      {
        const resolved = idMap.resolve("habit", action.payload.id);
        return {
        entity: "habit",
        action: "delete",
        localId: action.payload.id,
        serverId: resolved === action.payload.id ? undefined : resolved,
        data: {},
        };
      }
    case "toggleDay":
      {
        const resolved = idMap.resolve("habit", action.payload.id);
        return {
        entity: "habit",
        action: "toggle",
        localId: action.payload.id,
        serverId: resolved === action.payload.id ? undefined : resolved,
        data: { completed: action.payload.completed },
        };
      }
  }
}

export async function syncActionsBatch(actions: SyncAction[]) {
  const mapped = actions.map(mapActionToRequest);
  return await apiPost<SyncResponse>("/api/sync", { actions: mapped });
}

