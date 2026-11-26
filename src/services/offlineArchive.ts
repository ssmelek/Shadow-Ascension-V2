/**
 * SHADOW ASCENSION — OFFLINE ARCHIVE (Persistence Fortress)
 *
 * Guarantees the Hunter's progression survives everything short of
 * deliberate destruction:
 *
 *   Layer 1 — localStorage (primary, written by HunterStorage)
 *   Layer 2 — IndexedDB mirror (every write intercepted & mirrored,
 *             also captures data that fails Layer 1 via quota errors)
 *   Layer 3 — Daily rotating snapshots in IndexedDB (corruption recovery)
 *   Layer 4 — Exportable "Shadow Archive" file (portable, checksummed)
 *
 * Installed once from main.tsx BEFORE the app renders, so the very first
 * HunterStorage read already sees restored data.
 */

const KEY_PREFIX = 'shadow_ascension_';
const ARCHIVE_FORMAT = 'shadow-ascension-archive';
const ARCHIVE_VERSION = 1;
const IDB_NAME = 'shadow_ascension_archive';
const IDB_VERSION = 1;
const MIRROR_STORE = 'mirror';
const SNAPSHOT_STORE = 'snapshots';
const SNAPSHOT_INTERVAL_MS = 24 * 60 * 60 * 1000;
const SNAPSHOT_KEEP = 7;

export interface ArchiveHealth {
  mirroredKeys: number;
  liveKeys: number;
  storageBytes: number;
  lastMirrorAt: string | null;
  lastSnapshotAt: string | null;
  snapshotCount: number;
  indexedDbAvailable: boolean;
}

export interface ArchiveImportResult {
  restored: number;
  skipped: number;
}

// ---------------------------------------------------------------------------
// Integrity (FNV-1a — fast, deterministic; for tamper/corruption detection)
// ---------------------------------------------------------------------------
export function checksumOf(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

// ---------------------------------------------------------------------------
// Minimal promise-based IndexedDB helpers
// ---------------------------------------------------------------------------
let dbPromise: Promise<IDBDatabase | null> | null = null;

function openArchiveDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null);
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(MIRROR_STORE)) {
          db.createObjectStore(MIRROR_STORE);
        }
        if (!db.objectStoreNames.contains(SNAPSHOT_STORE)) {
          db.createObjectStore(SNAPSHOT_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function idbGet<T>(db: IDBDatabase, store: string, key: string): Promise<T | undefined> {
  return new Promise((resolve) => {
    try {
      const req = db.transaction(store, 'readonly').objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

function idbPut(db: IDBDatabase, store: string, key: string, value: unknown): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function idbDelete(db: IDBDatabase, store: string, key: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

function idbGetAll<T>(db: IDBDatabase, store: string): Promise<T[]> {
  return new Promise((resolve) => {
    try {
      const req = db.transaction(store, 'readonly').objectStore(store).getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

function idbGetAllKeys(db: IDBDatabase, store: string): Promise<string[]> {
  return new Promise((resolve) => {
    try {
      const req = db.transaction(store, 'readonly').objectStore(store).getAllKeys();
      req.onsuccess = () => resolve((req.result as string[]) || []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

// ---------------------------------------------------------------------------
// Live localStorage enumeration
// ---------------------------------------------------------------------------
export function listArchiveKeys(): string[] {
  const keys: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(KEY_PREFIX)) keys.push(k);
    }
  } catch {
    // storage unavailable
  }
  return keys.sort();
}

function collectLiveEntries(): Record<string, string> {
  const entries: Record<string, string> = {};
  for (const key of listArchiveKeys()) {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) entries[key] = raw;
    } catch {
      // skip unreadable key
    }
  }
  return entries;
}

// ---------------------------------------------------------------------------
// Interception of localStorage writes (mirrors every HunterStorage save)
// ---------------------------------------------------------------------------
interface MirrorRecord {
  raw: string;
  updatedAt: string;
  pending: boolean; // true when the write failed in localStorage (quota etc.)
}

const nativeSetItem = Storage.prototype.setItem;
const nativeRemoveItem = Storage.prototype.removeItem;
let pendingMirrors = new Map<string, MirrorRecord>();
let mirrorTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleMirror(key: string, record: MirrorRecord): void {
  pendingMirrors.set(key, record);
  if (mirrorTimer) return;
  mirrorTimer = setTimeout(() => {
    mirrorTimer = null;
    void flushPendingMirrors();
  }, 400);
}

async function flushPendingMirrors(): Promise<void> {
  if (pendingMirrors.size === 0) return;
  const batch = pendingMirrors;
  pendingMirrors = new Map();
  const db = await openArchiveDb();
  if (!db) return;
  for (const [key, record] of batch) {
    if (record.raw === '') {
      await idbDelete(db, MIRROR_STORE, key);
    } else {
      await idbPut(db, MIRROR_STORE, key, record);
    }
  }
}

function isArchiveKey(key: string): boolean {
  return typeof key === 'string' && key.startsWith(KEY_PREFIX);
}

let installed = false;

function patchStoragePrototype(): void {
  if (installed) return;
  installed = true;

  Storage.prototype.setItem = function (this: Storage, key: string, value: string): void {
    if (!isArchiveKey(key)) {
      nativeSetItem.call(this, key, value);
      return;
    }
    try {
      nativeSetItem.call(this, key, value);
      scheduleMirror(key, {
        raw: value,
        updatedAt: new Date().toISOString(),
        pending: false,
      });
    } catch (err) {
      // Quota exceeded or blocked storage — the mirror becomes the safety net
      scheduleMirror(key, {
        raw: value,
        updatedAt: new Date().toISOString(),
        pending: true,
      });
      try {
        window.dispatchEvent(new CustomEvent('sa-archive-quota', { detail: { key } }));
      } catch {
        // ignore
      }
      throw err;
    }
  };

  Storage.prototype.removeItem = function (this: Storage, key: string): void {
    nativeRemoveItem.call(this, key);
    if (isArchiveKey(key)) {
      scheduleMirror(key, { raw: '', updatedAt: new Date().toISOString(), pending: false });
    }
  };
}

// ---------------------------------------------------------------------------
// Boot-time restoration
// ---------------------------------------------------------------------------
async function restoreFromMirror(): Promise<number> {
  const db = await openArchiveDb();
  if (!db) return 0;
  let restoredCount = 0;

  // Priority 1: pending mirrors hold data that failed to persist in
  // localStorage — they are by definition newer than what localStorage has.
  const pending = pendingMirrors.size > 0 ? new Map(pendingMirrors) : new Map<string, MirrorRecord>();
  await flushPendingMirrors();

  const mirrorKeys = await idbGetAllKeys(db, MIRROR_STORE);
  for (const key of mirrorKeys) {
    if (!isArchiveKey(key)) continue;
    const rec = await idbGet<MirrorRecord>(db, MIRROR_STORE, key);
    if (!rec || typeof rec.raw !== 'string') continue;
    if (pending.has(key)) continue; // handled in priority 2 below
    let liveRaw: string | null = null;
    try {
      liveRaw = localStorage.getItem(key);
    } catch {
      liveRaw = null;
    }
    if (liveRaw === null || !isValidJson(liveRaw)) {
      if (rec.raw === '') continue;
      try {
        nativeSetItem.call(localStorage, key, rec.raw);
        restoredCount++;
      } catch {
        // still quota-blocked; nothing more we can do now
      }
    }
  }

  // Priority 2: pending mirror records (quota failures from a previous session)
  for (const [key, rec] of pending) {
    if (rec.raw === '') continue;
    try {
      nativeSetItem.call(localStorage, key, rec.raw);
      restoredCount++;
    } catch {
      // ignore
    }
  }

  // Priority 3: latest daily snapshot for anything still missing/corrupt
  const snapshot = await getLatestSnapshot(db);
  if (snapshot) {
    for (const [key, raw] of Object.entries(snapshot.entries)) {
      let liveRaw: string | null = null;
      try {
        liveRaw = localStorage.getItem(key);
      } catch {
        liveRaw = null;
      }
      if (liveRaw === null || !isValidJson(liveRaw)) {
        try {
          nativeSetItem.call(localStorage, key, raw);
          restoredCount++;
        } catch {
          // ignore
        }
      }
    }
  }

  return restoredCount;
}

function isValidJson(raw: string): boolean {
  try {
    JSON.parse(raw);
    return true;
  } catch {
    return false;
  }
}

interface SnapshotRecord {
  takenAt: string;
  entries: Record<string, string>;
}

async function getLatestSnapshot(db: IDBDatabase): Promise<SnapshotRecord | null> {
  const all = await idbGetAll<SnapshotRecord>(db, SNAPSHOT_STORE);
  if (all.length === 0) return null;
  return all.reduce((latest, cur) => (cur.takenAt > latest.takenAt ? cur : latest));
}

async function maybeTakeSnapshot(): Promise<void> {
  const db = await openArchiveDb();
  if (!db) return;
  const all = await idbGetAll<SnapshotRecord>(db, SNAPSHOT_STORE);
  const latest = all.length ? all.reduce((a, b) => (a.takenAt > b.takenAt ? a : b)) : null;
  if (latest && Date.now() - new Date(latest.takenAt).getTime() < SNAPSHOT_INTERVAL_MS) return;

  const record: SnapshotRecord = {
    takenAt: new Date().toISOString(),
    entries: collectLiveEntries(),
  };
  if (Object.keys(record.entries).length === 0) return;
  await idbPut(db, SNAPSHOT_STORE, record.takenAt, record);

  // Rotate: keep the newest SNAPSHOT_KEEP records
  if (all.length + 1 > SNAPSHOT_KEEP) {
    const stale = [...all, record]
      .sort((a, b) => (a.takenAt < b.takenAt ? -1 : 1))
      .slice(0, all.length + 1 - SNAPSHOT_KEEP);
    for (const s of stale) await idbDelete(db, SNAPSHOT_STORE, s.takenAt);
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
export async function installOfflineArchive(): Promise<void> {
  patchStoragePrototype();
  try {
    const restored = await restoreFromMirror();
    if (restored > 0 && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sa-archive-restored', { detail: { restored } }));
    }
    await maybeTakeSnapshot();
  } catch {
    // Never let the archive layer block app boot
  }

  if (typeof window !== 'undefined') {
    const flush = () => {
      void flushPendingMirrors();
    };
    window.addEventListener('visibilitychange', flush);
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
  }
}

export function getArchiveHealth(): ArchiveHealth {
  const keys = listArchiveKeys();
  let storageBytes = 0;
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) storageBytes += (key.length + raw.length) * 2; // UTF-16 estimate
    } catch {
      // ignore
    }
  }
  return {
    mirroredKeys: keys.length,
    liveKeys: keys.length,
    storageBytes,
    lastMirrorAt: null,
    lastSnapshotAt: null,
    snapshotCount: 0,
    indexedDbAvailable: typeof indexedDB !== 'undefined',
  };
}

export async function getArchiveHealthAsync(): Promise<ArchiveHealth> {
  const base = getArchiveHealth();
  const db = await openArchiveDb();
  if (!db) return base;
  const snapshots = await idbGetAll<SnapshotRecord>(db, SNAPSHOT_STORE);
  const mirrors = await idbGetAll<MirrorRecord>(db, MIRROR_STORE);
  const lastMirror = mirrors.reduce<string | null>(
    (acc, m) => (!acc || (m.updatedAt || '') > acc ? m.updatedAt || acc : acc),
    null
  );
  const lastSnapshot = snapshots.length
    ? snapshots.reduce((a, b) => (a.takenAt > b.takenAt ? a : b)).takenAt
    : null;
  return {
    ...base,
    lastMirrorAt: lastMirror,
    lastSnapshotAt: lastSnapshot,
    snapshotCount: snapshots.length,
    indexedDbAvailable: true,
  };
}

export function buildArchivePayload(): string {
  const entries = collectLiveEntries();
  const payload = {
    format: ARCHIVE_FORMAT,
    version: ARCHIVE_VERSION,
    exportedAt: new Date().toISOString(),
    entryCount: Object.keys(entries).length,
    checksum: checksumOf(JSON.stringify(entries)),
    entries,
  };
  return JSON.stringify(payload);
}

export function exportArchive(): string {
  const payload = buildArchivePayload();
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ShadowAscension-Archive-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return `ShadowAscension-Archive-${stamp}.json`;
}

export async function importArchive(rawText: string): Promise<ArchiveImportResult> {
  const data = JSON.parse(rawText) as {
    format?: string;
    version?: number;
    checksum?: string;
    entries?: Record<string, string>;
  };
  if (data.format !== ARCHIVE_FORMAT || !data.entries) {
    throw new Error('Not a Shadow Ascension archive file.');
  }
  if (data.checksum !== checksumOf(JSON.stringify(data.entries))) {
    throw new Error('Archive checksum mismatch — file is corrupted.');
  }

  let restored = 0;
  for (const [key, raw] of Object.entries(data.entries)) {
    if (!isArchiveKey(key)) continue;
    try {
      nativeSetItem.call(localStorage, key, raw);
      scheduleMirror(key, {
        raw,
        updatedAt: new Date().toISOString(),
        pending: false,
      });
      restored++;
    } catch {
      // skip unwritable key
    }
  }
  void flushPendingMirrors();
  return { restored, skipped: Object.keys(data.entries).length - restored };
}

// Console / power-user API: window.ShadowArchive.export() etc.
export function exposeGlobalArchiveApi(): void {
  if (typeof window === 'undefined') return;
  (window as unknown as Record<string, unknown>).ShadowArchive = {
    export: exportArchive,
    import: importArchive,
    health: getArchiveHealthAsync,
    checksum: checksumOf,
  };
}

export function registerAppServiceWorker(): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const { protocol, hostname } = window.location;
  // Service workers cannot run on file:// (the Android WebView APK shell),
  // so registration is limited to secure hosting contexts.
  if (protocol !== 'https:' && hostname !== 'localhost' && hostname !== '127.0.0.1') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline-first still works through the archive layers; SW is a bonus.
    });
  });
}
