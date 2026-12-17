import type {
  DocumentCategory,
  StorageOperationResult,
  StoredFileKind,
  StoredFileMetadata,
  StoredFileRecord,
} from '../types/workspace';
import { createId, nowIso } from '../utils/id';

export const INDEXED_DB_NAME = 'x47_academic_workspace';
export const INDEXED_DB_VERSION = 1;
const STORE_NAME = 'files';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = window.indexedDB.open(INDEXED_DB_NAME, INDEXED_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('kind', 'kind', { unique: false });
        store.createIndex('subjectId', 'subjectId', { unique: false });
        store.createIndex('category', 'category', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB database.'));
  });
}

function toMetadata(record: StoredFileRecord): StoredFileMetadata {
  const { blob: _blob, ...meta } = record;
  return meta;
}

export interface SaveFileInput {
  kind: StoredFileKind;
  title: string;
  description?: string;
  category: DocumentCategory;
  subjectId: string;
  file: File | Blob;
  fileName?: string;
}

/**
 * Saves a binary file (e.g., PDF course outline or document) into IndexedDB.
 * Rejects duplicate files with matching name, size, kind, and subjectId.
 */
export async function saveFile(
  input: SaveFileInput,
): Promise<StorageOperationResult<StoredFileMetadata>> {
  try {
    const fileName =
      input.fileName ?? (input.file instanceof File ? input.file.name : 'document.pdf');
    const mimeType = input.file.type || 'application/pdf';

    if (!input.title.trim()) {
      return { ok: false, error: 'File title is required.' };
    }
    if (input.file.size === 0) {
      return { ok: false, error: 'Cannot store an empty file.' };
    }

    const existingList = await listFileMetadata();
    if (existingList.ok && existingList.data) {
      const duplicate = existingList.data.find(
        (item) =>
          item.kind === input.kind &&
          item.subjectId === input.subjectId &&
          item.fileName === fileName &&
          item.fileSize === input.file.size,
      );
      if (duplicate) {
        return {
          ok: false,
          error: `"${fileName}" is already stored for this subject.`,
        };
      }
    }

    const db = await openDatabase();
    const timestamp = nowIso();
    const record: StoredFileRecord = {
      id: createId('file'),
      kind: input.kind,
      title: input.title.trim(),
      description: (input.description ?? '').trim(),
      category: input.category,
      subjectId: input.subjectId,
      fileName,
      fileSize: input.file.size,
      mimeType,
      blob: input.file,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Failed to write file.'));
      tx.oncomplete = () => db.close();
    });

    return { ok: true, data: toMetadata(record) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'IndexedDB save failed.',
    };
  }
}

export async function listFileMetadata(
  kind?: StoredFileKind,
): Promise<StorageOperationResult<StoredFileMetadata[]>> {
  try {
    const db = await openDatabase();
    const records = await new Promise<StoredFileRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error ?? new Error('Failed to read files.'));
      tx.oncomplete = () => db.close();
    });

    const filtered = kind ? records.filter((r) => r.kind === kind) : records;
    const sorted = filtered
      .map(toMetadata)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return { ok: true, data: sorted };
  } catch (err) {
    return {
      ok: false,
      data: [],
      error: err instanceof Error ? err.message : 'IndexedDB read failed.',
    };
  }
}

export async function getFileById(
  id: string,
): Promise<StorageOperationResult<StoredFileRecord | null>> {
  try {
    const db = await openDatabase();
    const record = await new Promise<StoredFileRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result as StoredFileRecord | undefined);
      req.onerror = () => reject(req.error ?? new Error('Failed to read file.'));
      tx.oncomplete = () => db.close();
    });

    return { ok: true, data: record ?? null };
  } catch (err) {
    return {
      ok: false,
      data: null,
      error: err instanceof Error ? err.message : 'IndexedDB lookup failed.',
    };
  }
}

export async function updateFileMetadata(
  id: string,
  patch: Partial<Pick<StoredFileMetadata, 'title' | 'description' | 'category' | 'subjectId'>>,
): Promise<StorageOperationResult<StoredFileMetadata>> {
  try {
    const existingRes = await getFileById(id);
    if (!existingRes.ok || !existingRes.data) {
      return { ok: false, error: existingRes.error ?? 'File not found.' };
    }

    const updated: StoredFileRecord = {
      ...existingRes.data,
      ...patch,
      updatedAt: nowIso(),
    };

    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).put(updated);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Failed to update file.'));
      tx.oncomplete = () => db.close();
    });

    return { ok: true, data: toMetadata(updated) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'IndexedDB update failed.',
    };
  }
}

export async function replaceFileBlob(
  id: string,
  file: File | Blob,
  fileName?: string,
): Promise<StorageOperationResult<StoredFileMetadata>> {
  try {
    const existingRes = await getFileById(id);
    if (!existingRes.ok || !existingRes.data) {
      return { ok: false, error: existingRes.error ?? 'File not found.' };
    }

    const nextName = fileName ?? (file instanceof File ? file.name : existingRes.data.fileName);
    const updated: StoredFileRecord = {
      ...existingRes.data,
      fileName: nextName,
      fileSize: file.size,
      mimeType: file.type || 'application/pdf',
      blob: file,
      updatedAt: nowIso(),
    };

    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).put(updated);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Failed to replace file.'));
      tx.oncomplete = () => db.close();
    });

    return { ok: true, data: toMetadata(updated) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'IndexedDB file replace failed.',
    };
  }
}

export async function deleteFile(id: string): Promise<StorageOperationResult<boolean>> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Failed to delete file.'));
      tx.oncomplete = () => db.close();
    });
    return { ok: true, data: true };
  } catch (err) {
    return {
      ok: false,
      data: false,
      error: err instanceof Error ? err.message : 'IndexedDB delete failed.',
    };
  }
}

export async function getAllFullFiles(): Promise<StorageOperationResult<StoredFileRecord[]>> {
  try {
    const db = await openDatabase();
    const records = await new Promise<StoredFileRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error ?? new Error('Failed to read files.'));
      tx.oncomplete = () => db.close();
    });
    return { ok: true, data: records };
  } catch (err) {
    return {
      ok: false,
      data: [],
      error: err instanceof Error ? err.message : 'IndexedDB export failed.',
    };
  }
}

export async function restoreFullFiles(
  records: StoredFileRecord[],
): Promise<StorageOperationResult<number>> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const rec of records) {
        store.put(rec);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error ?? new Error('Failed to restore files.'));
    });
    return { ok: true, data: records.length };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'IndexedDB restore failed.',
    };
  }
}

export async function clearAllFiles(): Promise<StorageOperationResult<boolean>> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const req = tx.objectStore(STORE_NAME).clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Failed to clear IndexedDB.'));
      tx.oncomplete = () => db.close();
    });
    return { ok: true, data: true };
  } catch (err) {
    return {
      ok: false,
      data: false,
      error: err instanceof Error ? err.message : 'Failed to clear IndexedDB.',
    };
  }
}
