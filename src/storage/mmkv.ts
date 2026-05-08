import { createMMKV } from "react-native-mmkv";

export const mmkv = createMMKV();

export const storage = {
  getString(key: string) {
    return mmkv.getString(key) ?? null;
  },
  setString(key: string, value: string) {
    mmkv.set(key, value);
  },
  delete(key: string) {
    mmkv.remove(key);
  },
};

