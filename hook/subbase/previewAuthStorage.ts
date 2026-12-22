/** Storage accepted by Supabase's `auth.storage` option. */
export interface PreviewAuthStorage {
  getItem: (key: string) => string | null | Promise<string | null>;
  setItem: (key: string, value: string) => void | Promise<void>;
  removeItem: (key: string) => void | Promise<void>;
}

/** Reads/writes auth session tokens to localStorage with graceful degradation. */
export function brokeredPreviewStorage(): PreviewAuthStorage | undefined {
  if (typeof window === 'undefined') return undefined;

  let storage: Storage | undefined;
  try {
    storage = localStorage;
    // Storage at quota still holds a session to restore, so probe with a read.
    storage.getItem('__storage_probe__');
  } catch {
    return undefined;
  }

  return {
    getItem: (key) => {
      try {
        return storage?.getItem(key) ?? null;
      } catch {
        return null;
      }
    },
    setItem: (key, value) => {
      try {
        storage?.setItem(key, value);
      } catch {
        // storage blocked: session lives in memory only
      }
    },
    removeItem: (key) => {
      try {
        storage?.removeItem(key);
      } catch {
        // storage blocked
      }
    },
  };
}
