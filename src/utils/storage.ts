import {
  DEFAULT_HOLIDAYS,
  DEFAULT_SCHEDULES,
  DEFAULT_SETTINGS,
} from '../data/defaultData';
import {
  BellHistoryItem,
  CustomAudioFile,
  HolidayItem,
  OperatorLogItem,
  ProfileSchedules,
  SystemSettings,
} from '../types/bell';

const DB_NAME = 'SmartSchoolBellSDN1Ngantru';
const DB_VERSION = 1;
const STORE_AUDIO = 'audioFiles';
const STORE_STATE = 'appState';

const LS_KEYS = {
  schedules: 'ssb_ngantru_schedules_v1',
  holidays: 'ssb_ngantru_holidays_v1',
  settings: 'ssb_ngantru_settings_v1',
  history: 'ssb_ngantru_history_v1',
  logs: 'ssb_ngantru_logs_v1',
  audioMeta: 'ssb_ngantru_audio_meta_v1',
  triggered: 'ssb_ngantru_triggered_v1',
};

interface StoredAudioRecord extends CustomAudioFile {
  blob: Blob;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia di browser ini.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_AUDIO)) {
        db.createObjectStore(STORE_AUDIO, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_STATE)) {
        db.createObjectStore(STORE_STATE, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function safeReadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteLS(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors on localStorage; IndexedDB handles primary backup
  }
}

async function writeStateIDB(key: string, value: unknown): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_STATE, 'readwrite');
      tx.objectStore(STORE_STATE).put({ key, value });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback already persisted in localStorage
  }
}

async function readStateIDB<T>(key: string): Promise<T | null> {
  try {
    const db = await openDatabase();
    const res = await new Promise<T | null>((resolve, reject) => {
      const tx = db.transaction(STORE_STATE, 'readonly');
      const req = tx.objectStore(STORE_STATE).get(key);
      req.onsuccess = () => resolve(req.result ? (req.result.value as T) : null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch {
    return null;
  }
}

export function loadInitialSchedules(): ProfileSchedules {
  return safeReadLS<ProfileSchedules>(LS_KEYS.schedules, DEFAULT_SCHEDULES);
}

export function saveSchedules(schedules: ProfileSchedules): void {
  safeWriteLS(LS_KEYS.schedules, schedules);
  void writeStateIDB('schedules', schedules);
}

export function loadInitialHolidays(): HolidayItem[] {
  return safeReadLS<HolidayItem[]>(LS_KEYS.holidays, DEFAULT_HOLIDAYS);
}

export function saveHolidays(holidays: HolidayItem[]): void {
  safeWriteLS(LS_KEYS.holidays, holidays);
  void writeStateIDB('holidays', holidays);
}

export function loadInitialSettings(): SystemSettings {
  const saved = safeReadLS<Partial<SystemSettings>>(LS_KEYS.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    operatorPermissions: {
      ...DEFAULT_SETTINGS.operatorPermissions,
      ...(saved.operatorPermissions ?? {}),
    },
  };
}

export function saveSettings(settings: SystemSettings): void {
  safeWriteLS(LS_KEYS.settings, settings);
  void writeStateIDB('settings', settings);
}

export function loadInitialHistory(): BellHistoryItem[] {
  return safeReadLS<BellHistoryItem[]>(LS_KEYS.history, []);
}

export function saveHistory(history: BellHistoryItem[]): void {
  const trimmed = history.slice(0, 300);
  safeWriteLS(LS_KEYS.history, trimmed);
  void writeStateIDB('history', trimmed);
}

export function loadInitialLogs(): OperatorLogItem[] {
  return safeReadLS<OperatorLogItem[]>(LS_KEYS.logs, []);
}

export function saveLogs(logs: OperatorLogItem[]): void {
  const trimmed = logs.slice(0, 300);
  safeWriteLS(LS_KEYS.logs, trimmed);
  void writeStateIDB('logs', trimmed);
}

export function loadTriggeredKeys(): Record<string, boolean> {
  return safeReadLS<Record<string, boolean>>(LS_KEYS.triggered, {});
}

export function saveTriggeredKey(key: string): void {
  const current = loadTriggeredKeys();
  const todayPrefix = key.split('|')[0];
  // Prune old date keys to keep storage clean
  const pruned: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(current)) {
    if (k.startsWith(todayPrefix)) {
      pruned[k] = v;
    }
  }
  pruned[key] = true;
  safeWriteLS(LS_KEYS.triggered, pruned);
}

export async function hydrateFromIDBIfNeeded(): Promise<{
  schedules?: ProfileSchedules;
  holidays?: HolidayItem[];
  settings?: SystemSettings;
  history?: BellHistoryItem[];
  logs?: OperatorLogItem[];
}> {
  const [schedules, holidays, settings, history, logs] = await Promise.all([
    readStateIDB<ProfileSchedules>('schedules'),
    readStateIDB<HolidayItem[]>('holidays'),
    readStateIDB<SystemSettings>('settings'),
    readStateIDB<BellHistoryItem[]>('history'),
    readStateIDB<OperatorLogItem[]>('logs'),
  ]);
  return {
    schedules: schedules ?? undefined,
    holidays: holidays ?? undefined,
    settings: settings ?? undefined,
    history: history ?? undefined,
    logs: logs ?? undefined,
  };
}

export async function saveCustomAudioFile(
  meta: CustomAudioFile,
  blob: Blob
): Promise<void> {
  const db = await openDatabase();
  const record: StoredAudioRecord = { ...meta, blob };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readwrite');
    tx.objectStore(STORE_AUDIO).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function listCustomAudioFiles(): Promise<CustomAudioFile[]> {
  try {
    const db = await openDatabase();
    const list = await new Promise<CustomAudioFile[]>((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const req = tx.objectStore(STORE_AUDIO).getAll();
      req.onsuccess = () => {
        const rows = (req.result as StoredAudioRecord[]).map(
          ({ id, name, mimeType, size, durationSec, createdAt }) => ({
            id,
            name,
            mimeType,
            size,
            durationSec,
            createdAt,
          })
        );
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
    safeWriteLS(LS_KEYS.audioMeta, list);
    return list;
  } catch {
    return safeReadLS<CustomAudioFile[]>(LS_KEYS.audioMeta, []);
  }
}

export async function getCustomAudioBlob(id: string): Promise<Blob | null> {
  try {
    const db = await openDatabase();
    const blob = await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(STORE_AUDIO, 'readonly');
      const req = tx.objectStore(STORE_AUDIO).get(id);
      req.onsuccess = () => {
        const res = req.result as StoredAudioRecord | undefined;
        resolve(res ? res.blob : null);
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
    return blob;
  } catch {
    return null;
  }
}

export async function deleteCustomAudioFile(id: string): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIO, 'readwrite');
    tx.objectStore(STORE_AUDIO).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export interface BackupPayload {
  app: 'SMART_SCHOOL_BELL_SDN1_NGANTRU';
  version: number;
  exportedAt: string;
  schedules: ProfileSchedules;
  holidays: HolidayItem[];
  settings: SystemSettings;
  history: BellHistoryItem[];
  logs: OperatorLogItem[];
  customAudios: Array<CustomAudioFile & { dataUrl: string }>;
}

export async function exportFullBackup(includeCustomAudio: boolean): Promise<BackupPayload> {
  const audioList = await listCustomAudioFiles();
  const customAudios: Array<CustomAudioFile & { dataUrl: string }> = [];

  if (includeCustomAudio) {
    for (const meta of audioList) {
      const blob = await getCustomAudioBlob(meta.id);
      if (blob) {
        const dataUrl = await blobToDataUrl(blob);
        customAudios.push({ ...meta, dataUrl });
      }
    }
  }

  return {
    app: 'SMART_SCHOOL_BELL_SDN1_NGANTRU',
    version: 1,
    exportedAt: new Date().toISOString(),
    schedules: loadInitialSchedules(),
    holidays: loadInitialHolidays(),
    settings: loadInitialSettings(),
    history: loadInitialHistory(),
    logs: loadInitialLogs(),
    customAudios,
  };
}

export async function importFullBackup(payload: BackupPayload): Promise<void> {
  if (payload.app !== 'SMART_SCHOOL_BELL_SDN1_NGANTRU' || !payload.schedules) {
    throw new Error('Format file cadangan tidak valid untuk aplikasi Smart School Bell.');
  }

  saveSchedules(payload.schedules);
  if (Array.isArray(payload.holidays)) saveHolidays(payload.holidays);
  if (payload.settings) saveSettings(payload.settings);
  if (Array.isArray(payload.history)) saveHistory(payload.history);
  if (Array.isArray(payload.logs)) saveLogs(payload.logs);

  if (Array.isArray(payload.customAudios)) {
    for (const item of payload.customAudios) {
      if (item.dataUrl) {
        const blob = await dataUrlToBlob(item.dataUrl);
        await saveCustomAudioFile(
          {
            id: item.id,
            name: item.name,
            mimeType: item.mimeType,
            size: item.size,
            durationSec: item.durationSec,
            createdAt: item.createdAt,
          },
          blob
        );
      }
    }
  }
}
