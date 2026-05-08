import type { SyncAction } from "./types";


export async function executeSyncAction(action: SyncAction): Promise<void> {
  // Kept for legacy fallback path in the processor. The main sync path is
  // batched via `POST /api/sync`.
  void action;
}
