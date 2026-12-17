import type {
  Assignment,
  LearningResource,
  LectureNote,
  StorageOperationResult,
  StructuredWorkspaceData,
  Subject,
  WorkspacePreferences,
} from '../types/workspace';
import { createId, nowIso } from '../utils/id';
import {
  isValidAssignment,
  isValidLearningResource,
  isValidLectureNote,
  isValidSubject,
  isValidWorkspacePreferences,
  sanitizeRecordArray,
} from '../utils/validation';

export const LOCAL_STORAGE_VERSION = 1;

const STORAGE_KEYS = {
  subjects: 'x47_ws_subjects_v1',
  assignments: 'x47_ws_assignments_v1',
  notes: 'x47_ws_notes_v1',
  resources: 'x47_ws_resources_v1',
  preferences: 'x47_ws_preferences_v1',
} as const;

interface VersionedEnvelope<T> {
  version: number;
  updatedAt: string;
  data: T;
}

export function getDefaultPreferences(): WorkspacePreferences {
  return {
    displayName: 'Usman Khan',
    institution: 'Institute of Management Sciences (IMSciences), Peshawar',
    currentSemester: 'Semester 1 (2025)',
    compactView: false,
    updatedAt: nowIso(),
  };
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readEnvelope<T>(key: string): StorageOperationResult<T> {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'LocalStorage is unavailable in this environment.' };
  }

  try {
    const raw = storage.getItem(key);
    if (raw === null) {
      return { ok: true, data: undefined };
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'version' in parsed &&
      'data' in parsed
    ) {
      const envelope = parsed as VersionedEnvelope<T>;
      if (envelope.version !== LOCAL_STORAGE_VERSION) {
        return {
          ok: false,
          error: `Incompatible storage version (${String(envelope.version)}).`,
        };
      }
      return { ok: true, data: envelope.data };
    }

    return { ok: false, error: 'Corrupted storage envelope detected.' };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to parse stored JSON.',
    };
  }
}

function writeEnvelope<T>(key: string, data: T): StorageOperationResult<T> {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, error: 'LocalStorage is unavailable in this environment.' };
  }

  try {
    const envelope: VersionedEnvelope<T> = {
      version: LOCAL_STORAGE_VERSION,
      updatedAt: nowIso(),
      data,
    };
    storage.setItem(key, JSON.stringify(envelope));
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `LocalStorage write failed: ${err.message}`
          : 'LocalStorage write failed.',
    };
  }
}

interface EntityTimestamps {
  id: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Factory creating typed CRUD operations for any LocalStorage-backed collection.
 */
function createCollectionRepository<T extends EntityTimestamps>(
  storageKey: string,
  prefix: string,
  guard: (item: unknown) => item is T,
) {
  function list(): StorageOperationResult<T[]> {
    const res = readEnvelope<unknown>(storageKey);
    if (!res.ok) {
      return { ok: false, data: [], error: res.error };
    }
    if (res.data === undefined) {
      return { ok: true, data: [] };
    }
    const { items, droppedCount } = sanitizeRecordArray(res.data, guard);
    if (droppedCount > 0) {
      writeEnvelope(storageKey, items);
      return {
        ok: true,
        data: items,
        error: `Recovered storage by skipping ${droppedCount} invalid record(s).`,
      };
    }
    return { ok: true, data: items };
  }

  function getById(id: string): StorageOperationResult<T | null> {
    const res = list();
    const found = (res.data ?? []).find((item) => item.id === id) ?? null;
    return { ok: res.ok, data: found, error: res.error };
  }

  function create(
    input: Omit<T, 'id' | 'createdAt' | 'updatedAt'>,
  ): StorageOperationResult<T> {
    const current = list();
    const timestamp = nowIso();
    const record = {
      ...input,
      id: createId(prefix),
      createdAt: timestamp,
      updatedAt: timestamp,
    } as T;

    if (!guard(record)) {
      return { ok: false, error: 'Record failed validation before saving.' };
    }

    const next = [record, ...(current.data ?? [])];
    const writeRes = writeEnvelope(storageKey, next);
    return writeRes.ok ? { ok: true, data: record } : { ok: false, error: writeRes.error };
  }

  function update(
    id: string,
    patch: Partial<Omit<T, 'id' | 'createdAt'>>,
  ): StorageOperationResult<T> {
    const current = list();
    const items = current.data ?? [];
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) {
      return { ok: false, error: 'Record not found.' };
    }

    const updated = {
      ...items[index],
      ...patch,
      id: items[index].id,
      createdAt: items[index].createdAt,
      updatedAt: nowIso(),
    } as T;

    if (!guard(updated)) {
      return { ok: false, error: 'Updated record failed validation.' };
    }

    const next = [...items];
    next[index] = updated;
    const writeRes = writeEnvelope(storageKey, next);
    return writeRes.ok ? { ok: true, data: updated } : { ok: false, error: writeRes.error };
  }

  function remove(id: string): StorageOperationResult<boolean> {
    const current = list();
    const items = current.data ?? [];
    const next = items.filter((item) => item.id !== id);
    if (next.length === items.length) {
      return { ok: false, data: false, error: 'Record not found.' };
    }
    const writeRes = writeEnvelope(storageKey, next);
    return writeRes.ok
      ? { ok: true, data: true }
      : { ok: false, data: false, error: writeRes.error };
  }

  function replaceAll(records: T[]): StorageOperationResult<T[]> {
    const { items, droppedCount } = sanitizeRecordArray(records, guard);
    if (droppedCount > 0) {
      return {
        ok: false,
        error: `Rejected ${droppedCount} invalid record(s) during replacement.`,
      };
    }
    return writeEnvelope(storageKey, items);
  }

  return { list, getById, create, update, remove, replaceAll };
}

export const subjectsRepo = createCollectionRepository<Subject>(
  STORAGE_KEYS.subjects,
  'sub',
  isValidSubject,
);

export const assignmentsRepo = createCollectionRepository<Assignment>(
  STORAGE_KEYS.assignments,
  'asg',
  isValidAssignment,
);

export const notesRepo = createCollectionRepository<LectureNote>(
  STORAGE_KEYS.notes,
  'note',
  isValidLectureNote,
);

export const resourcesRepo = createCollectionRepository<LearningResource>(
  STORAGE_KEYS.resources,
  'res',
  isValidLearningResource,
);

export function getPreferences(): StorageOperationResult<WorkspacePreferences> {
  const res = readEnvelope<unknown>(STORAGE_KEYS.preferences);
  if (!res.ok) {
    const defaults = getDefaultPreferences();
    return { ok: false, data: defaults, error: res.error };
  }
  if (res.data === undefined || !isValidWorkspacePreferences(res.data)) {
    const defaults = getDefaultPreferences();
    writeEnvelope(STORAGE_KEYS.preferences, defaults);
    return { ok: true, data: defaults };
  }
  return { ok: true, data: res.data };
}

export function updatePreferences(
  patch: Partial<Omit<WorkspacePreferences, 'updatedAt'>>,
): StorageOperationResult<WorkspacePreferences> {
  const current = getPreferences().data ?? getDefaultPreferences();
  const next: WorkspacePreferences = {
    ...current,
    ...patch,
    updatedAt: nowIso(),
  };
  if (!isValidWorkspacePreferences(next)) {
    return { ok: false, error: 'Invalid workspace preferences.' };
  }
  return writeEnvelope(STORAGE_KEYS.preferences, next);
}

export function getStructuredWorkspaceData(): StructuredWorkspaceData {
  return {
    version: LOCAL_STORAGE_VERSION,
    subjects: subjectsRepo.list().data ?? [],
    assignments: assignmentsRepo.list().data ?? [],
    notes: notesRepo.list().data ?? [],
    resources: resourcesRepo.list().data ?? [],
    preferences: getPreferences().data ?? getDefaultPreferences(),
  };
}

export function replaceStructuredWorkspaceData(
  data: StructuredWorkspaceData,
): StorageOperationResult<StructuredWorkspaceData> {
  const s = subjectsRepo.replaceAll(data.subjects);
  const a = assignmentsRepo.replaceAll(data.assignments);
  const n = notesRepo.replaceAll(data.notes);
  const r = resourcesRepo.replaceAll(data.resources);
  const p = updatePreferences(data.preferences);

  if (!s.ok || !a.ok || !n.ok || !r.ok || !p.ok) {
    return {
      ok: false,
      error: s.error || a.error || n.error || r.error || p.error || 'Failed to restore data.',
    };
  }

  return { ok: true, data: getStructuredWorkspaceData() };
}

export function clearAllStructuredData(): StorageOperationResult<boolean> {
  const storage = getStorage();
  if (!storage) {
    return { ok: false, data: false, error: 'LocalStorage is unavailable.' };
  }
  try {
    Object.values(STORAGE_KEYS).forEach((key) => storage.removeItem(key));
    return { ok: true, data: true };
  } catch (err) {
    return {
      ok: false,
      data: false,
      error: err instanceof Error ? err.message : 'Failed to clear LocalStorage.',
    };
  }
}
