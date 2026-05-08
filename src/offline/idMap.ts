import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";

type Entity = "task" | "habit";

type IdMapState = {
  task: Record<string, string>;
  habit: Record<string, string>;
};

function readState(): IdMapState {
  const raw = storage.getString(storageKeys.syncIdMap);
  if (!raw) return { task: {}, habit: {} };
  try {
    const parsed = JSON.parse(raw) as Partial<IdMapState>;
    return {
      task: parsed.task ?? {},
      habit: parsed.habit ?? {},
    };
  } catch {
    return { task: {}, habit: {} };
  }
}

function writeState(next: IdMapState) {
  storage.setString(storageKeys.syncIdMap, JSON.stringify(next));
}

export const idMap = {
  getServerId(entity: Entity, localOrServerId: string): string | undefined {
    const state = readState();
    return state[entity][localOrServerId];
  },

  setMapping(entity: Entity, localId: string, serverId: string) {
    const state = readState();
    state[entity][localId] = serverId;
    writeState(state);
  },

  deleteMapping(entity: Entity, localId: string) {
    const state = readState();
    if (!(localId in state[entity])) return;
    delete state[entity][localId];
    writeState(state);
  },

  resolve(entity: Entity, id: string): string {
    return idMap.getServerId(entity, id) ?? id;
  },
};

