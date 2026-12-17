import JSZip from 'jszip';
import type {
  StorageOperationResult,
  StoredFileMetadata,
  StoredFileRecord,
  StructuredWorkspaceData,
} from '../types/workspace';
import { nowIso } from '../utils/id';
import {
  isValidAssignment,
  isValidLearningResource,
  isValidLectureNote,
  isValidSubject,
  isValidWorkspacePreferences,
  sanitizeRecordArray,
} from '../utils/validation';
import { getAllFullFiles, restoreFullFiles } from './indexedDBService';
import {
  getDefaultPreferences,
  getStructuredWorkspaceData,
  LOCAL_STORAGE_VERSION,
  replaceStructuredWorkspaceData,
} from './localStorageService';

export const BACKUP_FORMAT_VERSION = 1;

export interface StructuredBackupPayload {
  app: 'X-47';
  version: number;
  exportedAt: string;
  counts: {
    subjects: number;
    assignments: number;
    notes: number;
    resources: number;
  };
  data: StructuredWorkspaceData;
}

export interface FilesZipManifest {
  app: 'X-47';
  version: number;
  exportedAt: string;
  files: Array<StoredFileMetadata & { zipEntryPath: string }>;
}

export interface ParsedFilesBackup {
  manifest: FilesZipManifest;
  records: StoredFileRecord[];
}

export function createStructuredBackup(): StructuredBackupPayload {
  const data = getStructuredWorkspaceData();
  return {
    app: 'X-47',
    version: BACKUP_FORMAT_VERSION,
    exportedAt: nowIso(),
    counts: {
      subjects: data.subjects.length,
      assignments: data.assignments.length,
      notes: data.notes.length,
      resources: data.resources.length,
    },
    data,
  };
}

export function downloadStructuredBackup(): void {
  const payload = createStructuredBackup();
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `x47-academic-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Parses and validates a JSON backup string, rejecting incompatible versions.
 */
export function parseStructuredBackup(
  rawJson: string,
): StorageOperationResult<StructuredBackupPayload> {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { ok: false, error: 'Backup file must contain a JSON object.' };
    }

    const candidate = parsed as Partial<StructuredBackupPayload>;
    if (candidate.app !== 'X-47') {
      return { ok: false, error: 'Unrecognized backup format (expected X-47 backup).' };
    }
    if (candidate.version !== BACKUP_FORMAT_VERSION) {
      return {
        ok: false,
        error: `Incompatible backup version: ${String(candidate.version)}. Expected version ${BACKUP_FORMAT_VERSION}.`,
      };
    }
    if (!candidate.data || typeof candidate.data !== 'object') {
      return { ok: false, error: 'Backup payload is missing workspace data.' };
    }

    const subjectsRes = sanitizeRecordArray(candidate.data.subjects, isValidSubject);
    const assignmentsRes = sanitizeRecordArray(candidate.data.assignments, isValidAssignment);
    const notesRes = sanitizeRecordArray(candidate.data.notes, isValidLectureNote);
    const resourcesRes = sanitizeRecordArray(candidate.data.resources, isValidLearningResource);
    const preferences = isValidWorkspacePreferences(candidate.data.preferences)
      ? candidate.data.preferences
      : getDefaultPreferences();

    const sanitizedData: StructuredWorkspaceData = {
      version: LOCAL_STORAGE_VERSION,
      subjects: subjectsRes.items,
      assignments: assignmentsRes.items,
      notes: notesRes.items,
      resources: resourcesRes.items,
      preferences,
    };

    const totalDropped =
      subjectsRes.droppedCount +
      assignmentsRes.droppedCount +
      notesRes.droppedCount +
      resourcesRes.droppedCount;

    return {
      ok: true,
      data: {
        app: 'X-47',
        version: BACKUP_FORMAT_VERSION,
        exportedAt: typeof candidate.exportedAt === 'string' ? candidate.exportedAt : nowIso(),
        counts: {
          subjects: sanitizedData.subjects.length,
          assignments: sanitizedData.assignments.length,
          notes: sanitizedData.notes.length,
          resources: sanitizedData.resources.length,
        },
        data: sanitizedData,
      },
      error:
        totalDropped > 0
          ? `Skipped ${totalDropped} invalid record(s) while validating backup.`
          : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to parse JSON backup.',
    };
  }
}

export function applyStructuredBackup(
  payload: StructuredBackupPayload,
): StorageOperationResult<StructuredWorkspaceData> {
  return replaceStructuredWorkspaceData(payload.data);
}

/**
 * Exports all IndexedDB files (PDFs and binary documents) into a ZIP archive.
 */
export async function exportUploadedFilesZip(): Promise<StorageOperationResult<number>> {
  const res = await getAllFullFiles();
  if (!res.ok || !res.data) {
    return { ok: false, error: res.error ?? 'Failed to read files from IndexedDB.' };
  }

  try {
    const zip = new JSZip();
    const manifestEntries: FilesZipManifest['files'] = [];

    for (const rec of res.data) {
      const safeName = rec.fileName.replace(/[/\\?%*:|"<>]/g, '_');
      const zipEntryPath = `files/${rec.id}_${safeName}`;
      zip.file(zipEntryPath, rec.blob);
      const { blob: _blob, ...meta } = rec;
      manifestEntries.push({ ...meta, zipEntryPath });
    }

    const manifest: FilesZipManifest = {
      app: 'X-47',
      version: BACKUP_FORMAT_VERSION,
      exportedAt: nowIso(),
      files: manifestEntries,
    };

    zip.file('manifest.json', JSON.stringify(manifest, null, 2));

    const archiveBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(archiveBlob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `x47-files-backup-${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);

    return { ok: true, data: res.data.length };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to generate ZIP archive.',
    };
  }
}

export async function parseFilesZipBackup(
  zipFile: File,
): Promise<StorageOperationResult<ParsedFilesBackup>> {
  try {
    const zip = await JSZip.loadAsync(zipFile);
    const manifestEntry = zip.file('manifest.json');
    if (!manifestEntry) {
      return { ok: false, error: 'ZIP archive is missing manifest.json.' };
    }

    const manifestText = await manifestEntry.async('string');
    const manifest = JSON.parse(manifestText) as Partial<FilesZipManifest>;

    if (manifest.app !== 'X-47') {
      return { ok: false, error: 'Unrecognized files archive (expected X-47 backup).' };
    }
    if (manifest.version !== BACKUP_FORMAT_VERSION) {
      return {
        ok: false,
        error: `Incompatible archive version: ${String(manifest.version)}.`,
      };
    }
    if (!Array.isArray(manifest.files)) {
      return { ok: false, error: 'Invalid manifest file list.' };
    }

    const records: StoredFileRecord[] = [];
    let missingEntries = 0;

    for (const item of manifest.files) {
      if (!item || typeof item.id !== 'string' || typeof item.zipEntryPath !== 'string') {
        missingEntries += 1;
        continue;
      }
      const zipEntry = zip.file(item.zipEntryPath);
      if (!zipEntry) {
        missingEntries += 1;
        continue;
      }
      const rawBlob = await zipEntry.async('blob');
      const typedBlob = new Blob([rawBlob], { type: item.mimeType || 'application/pdf' });
      const { zipEntryPath: _path, ...meta } = item;
      records.push({
        ...meta,
        blob: typedBlob,
      });
    }

    if (manifest.files.length > 0 && records.length === 0) {
      return { ok: false, error: 'Archive is incomplete: no valid file entries were found.' };
    }

    return {
      ok: true,
      data: {
        manifest: manifest as FilesZipManifest,
        records,
      },
      error:
        missingEntries > 0
          ? `Archive is partially incomplete: ${missingEntries} file entry(ies) could not be read.`
          : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to read ZIP archive.',
    };
  }
}

export async function applyFilesZipBackup(
  parsed: ParsedFilesBackup,
): Promise<StorageOperationResult<number>> {
  return restoreFullFiles(parsed.records);
}
