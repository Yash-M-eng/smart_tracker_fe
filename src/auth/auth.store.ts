import { useSyncExternalStore } from "react";
import { storage } from "../storage/mmkv";
import { storageKeys } from "../storage/keys";
import { mmkv } from "../storage/mmkv";

export const authStore = {
  getToken(): string | null {
    return storage.getString(storageKeys.authToken);
  },
  setToken(token: string) {
    storage.setString(storageKeys.authToken, token);
  },
  clear() {
    storage.delete(storageKeys.authToken);
  },
};

export function useAuthToken() {
  return useSyncExternalStore(
    (onChange) => {
      const sub = mmkv.addOnValueChangedListener((key) => {
        if (key === storageKeys.authToken) onChange();
      });
      return () => sub.remove();
    },
    () => authStore.getToken(),
    () => authStore.getToken()
  );
}

