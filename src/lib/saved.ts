/** The two calls we need from AsyncStorage, so this can be tested without a phone. */
export type Storage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};
export type Saved = {
  data: Record<string, unknown> | null;
  /** False when the phone would not give the data back: saving now could overwrite a good copy. */
  canSave: boolean;
};

const backupKey = (key: string) => `${key}/backup`;
const damagedKey = (key: string) => `${key}/damaged`;

function parse(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/**
 * Reads the saved data without ever losing it. A failed read is retried, damaged data is
 * set aside and replaced by the copy from the last good launch.
 */
export async function loadSaved(storage: Storage, key: string, retryDelay = 200): Promise<Saved> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const raw = await storage.getItem(key);
      const data = parse(raw);
      if (data) {
        await storage.setItem(backupKey(key), raw!).catch(() => {});
        return { data, canSave: true };
      }
      if (raw) await storage.setItem(damagedKey(key), raw).catch(() => {});
      return { data: parse(await storage.getItem(backupKey(key))), canSave: true };
    } catch {
      await new Promise((done) => setTimeout(done, retryDelay));
    }
  }
  return { data: null, canSave: false };
}

/** Forgets the copies too, for "Erase everything". */
export async function clearCopies(storage: Storage, key: string) {
  await Promise.all([storage.setItem(backupKey(key), ''), storage.setItem(damagedKey(key), '')]);
}

/** Known fields only, each of the same type as its default. Anything else falls back to the default. */
export function withDefaults<T extends object>(saved: Record<string, unknown> | null, defaults: T): T {
  if (!saved) return defaults;
  const out = { ...defaults } as Record<string, unknown>;
  for (const [name, fallback] of Object.entries(defaults)) {
    const value = saved[name];
    if (value === undefined) continue;
    const kind = (v: unknown) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);
    if (fallback === null || kind(value) === kind(fallback)) out[name] = value;
  }
  return out as T;
}
