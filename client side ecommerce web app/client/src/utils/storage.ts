import { logger } from './logger';

const memoryStore = new Map<string, string>();

const isLocalStorageAvailable = (): boolean => {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
};

export const storage = {
  get<T>(key: string, defaultValue: T): T {
    try {
      if (isLocalStorageAvailable()) {
        const item = window.localStorage.getItem(key);
        if (item === null) return defaultValue;
        return JSON.parse(item) as T;
      } else {
        const item = memoryStore.get(key);
        if (item === undefined) return defaultValue;
        return JSON.parse(item) as T;
      }
    } catch (err) {
      logger.warn('StorageManager', `Failed to parse storage key: ${key}`, { key, error: String(err) });
      return defaultValue;
    }
  },

  set<T>(key: string, value: T): boolean {
    try {
      const serialized = JSON.stringify(value);
      if (isLocalStorageAvailable()) {
        window.localStorage.setItem(key, serialized);
      } else {
        memoryStore.set(key, serialized);
      }
      return true;
    } catch (err) {
      logger.error('StorageManager', `Failed to set storage key: ${key}`, err, { key });
      return false;
    }
  },

  remove(key: string): void {
    try {
      if (isLocalStorageAvailable()) {
        window.localStorage.removeItem(key);
      } else {
        memoryStore.delete(key);
      }
    } catch (err) {
      logger.warn('StorageManager', `Failed to remove storage key: ${key}`, { key });
    }
  },
};
