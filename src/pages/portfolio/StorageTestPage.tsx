import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { CheckCircle2, Database, HardDrive, Play, Trash2, XCircle } from 'lucide-react';
import { Badge, Button, Card, Input, SectionHeading } from '../../components/ui';
import {
  applyStructuredBackup,
  createStructuredBackup,
  downloadStructuredBackup,
  parseStructuredBackup,
} from '../../services/backupService';
import {
  deleteFile,
  getFileById,
  listFileMetadata,
  saveFile,
  updateFileMetadata,
} from '../../services/indexedDBService';
import {
  assignmentsRepo,
  getPreferences,
  notesRepo,
  resourcesRepo,
  subjectsRepo,
  updatePreferences,
} from '../../services/localStorageService';
import type { StoredFileMetadata, Subject } from '../../types/workspace';

interface TestLogEntry {
  name: string;
  passed: boolean;
  detail: string;
}

/**
 * Phase 4 Storage Verification Page for LocalStorage, IndexedDB, and Backup services.
 */
export function StorageTestPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [files, setFiles] = useState<StoredFileMetadata[]>([]);
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [testResults, setTestResults] = useState<TestLogEntry[]>([]);

  const refreshData = async () => {
    const subRes = subjectsRepo.list();
    setSubjects(subRes.data ?? []);
    const fileRes = await listFileMetadata();
    setFiles(fileRes.data ?? []);
  };

  useEffect(() => {
    void refreshData();
  }, []);

  const handleAddSubject = () => {
    if (!subjectName.trim()) {
      setStatusMessage('Enter a subject name first.');
      return;
    }
    const res = subjectsRepo.create({
      name: subjectName.trim(),
      code: subjectCode.trim() || 'SE-101',
      semester: 'Semester 1 (2025)',
      description: 'Created from Storage Test Page',
    });
    if (res.ok) {
      setSubjectName('');
      setSubjectCode('');
      setStatusMessage(`Saved "${res.data?.name}" to LocalStorage.`);
      void refreshData();
    } else {
      setStatusMessage(res.error ?? 'Failed to save subject.');
    }
  };

  const handleDeleteSubject = (id: string) => {
    const res = subjectsRepo.remove(id);
    setStatusMessage(res.ok ? 'Subject deleted from LocalStorage.' : res.error ?? 'Delete failed.');
    void refreshData();
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const res = await saveFile({
      kind: 'document',
      title: file.name,
      category: 'Other',
      subjectId: subjects[0]?.id ?? '',
      file,
    });
    setStatusMessage(
      res.ok ? `Stored "${file.name}" (${file.size} bytes) in IndexedDB.` : res.error ?? 'Error',
    );
    await refreshData();
  };

  const handleDownloadFile = async (id: string) => {
    const res = await getFileById(id);
    if (!res.ok || !res.data) {
      setStatusMessage(res.error ?? 'File not found.');
      return;
    }
    const url = URL.createObjectURL(res.data.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.data.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const handleDeleteFile = async (id: string) => {
    const res = await deleteFile(id);
    setStatusMessage(res.ok ? 'File deleted from IndexedDB.' : res.error ?? 'Delete failed.');
    await refreshData();
  };

  const runSelfTests = async () => {
    const logs: TestLogEntry[] = [];

    // 1. LocalStorage Subject CRUD
    const createdSub = subjectsRepo.create({
      name: '__Test Subject__',
      code: 'TST-100',
      semester: '2025',
      description: 'Test record',
    });
    const updatedSub = createdSub.data
      ? subjectsRepo.update(createdSub.data.id, { name: '__Test Subject Updated__' })
      : { ok: false };
    const fetchedSub = createdSub.data ? subjectsRepo.getById(createdSub.data.id) : { data: null };
    const removedSub = createdSub.data ? subjectsRepo.remove(createdSub.data.id) : { ok: false };

    logs.push({
      name: 'LocalStorage Subject CRUD',
      passed:
        createdSub.ok &&
        updatedSub.ok &&
        fetchedSub.data?.name === '__Test Subject Updated__' &&
        removedSub.ok,
      detail: 'Create, update, read, and delete verified.',
    });

    // 2. Assignments, Notes, Resources, Preferences
    const asg = assignmentsRepo.create({
      title: '__Test Assignment__',
      description: 'Test',
      subjectId: '',
      dueDate: '2026-12-31',
      status: 'Pending',
    });
    const note = notesRepo.create({
      title: '__Test Note__',
      content: 'Sample content',
      subjectId: '',
    });
    const resItem = resourcesRepo.create({
      title: '__Test Resource__',
      url: 'https://flutter.dev',
      description: 'Docs',
      category: 'Documentation',
      subjectId: '',
    });
    const pref = updatePreferences({ compactView: !getPreferences().data?.compactView });
    const cleanupOk =
      (asg.data ? assignmentsRepo.remove(asg.data.id).ok : false) &&
      (note.data ? notesRepo.remove(note.data.id).ok : false) &&
      (resItem.data ? resourcesRepo.remove(resItem.data.id).ok : false);

    logs.push({
      name: 'Assignments, Notes, Resources & Preferences',
      passed: asg.ok && note.ok && resItem.ok && pref.ok && cleanupOk,
      detail: 'All structured LocalStorage repositories passed.',
    });

    // 3. Backup Validation & Incompatible Version Guard
    const backup = createStructuredBackup();
    const validParsed = parseStructuredBackup(JSON.stringify(backup));
    const invalidVersion = parseStructuredBackup(
      JSON.stringify({ ...backup, version: 999 }),
    );
    const corruptedJson = parseStructuredBackup('{broken-json');

    logs.push({
      name: 'Backup Validation & Version Check',
      passed: validParsed.ok && !invalidVersion.ok && !corruptedJson.ok,
      detail: 'Valid backup accepted; incompatible version & corrupted JSON rejected.',
    });

    // 4. Backup Apply Roundtrip
    const applyRes = validParsed.data ? applyStructuredBackup(validParsed.data) : { ok: false };
    logs.push({
      name: 'Structured Backup Apply',
      passed: applyRes.ok,
      detail: 'Roundtrip restore completed cleanly.',
    });

    // 5. IndexedDB Binary File CRUD
    const sampleBlob = new Blob(['%PDF-1.4\n% X-47 Test Binary'], { type: 'application/pdf' });
    const savedFile = await saveFile({
      kind: 'outline',
      title: '__Test_Outline.pdf',
      category: 'Course Outline',
      subjectId: '',
      file: sampleBlob,
      fileName: '__test_outline.pdf',
    });
    const updatedMeta = savedFile.data
      ? await updateFileMetadata(savedFile.data.id, { title: '__Test_Outline_Renamed.pdf' })
      : { ok: false };
    const fetchedFile = savedFile.data ? await getFileById(savedFile.data.id) : { data: null };
    const deletedFile = savedFile.data ? await deleteFile(savedFile.data.id) : { ok: false };

    logs.push({
      name: 'IndexedDB Binary File CRUD',
      passed:
        savedFile.ok &&
        updatedMeta.ok &&
        fetchedFile.data?.title === '__Test_Outline_Renamed.pdf' &&
        deletedFile.ok,
      detail: 'Binary blob saved, metadata updated, retrieved, and deleted.',
    });

    setTestResults(logs);
    await refreshData();
  };

  return (
    <main className="x47-container x47-section space-y-10">
      <section className="space-y-4 border-b border-warm-charcoal/12 pb-8">
        <Badge variant="crimson">Phase 4 · Storage Verification</Badge>
        <SectionHeading
          title="LocalStorage & IndexedDB Test Suite"
          description="Verify typed CRUD persistence, corrupted data handling, IndexedDB binary storage, and JSON backup validation."
          action={
            <Button variant="primary" leftIcon={<Play className="h-4 w-4" />} onClick={runSelfTests}>
              Run Storage Self-Tests
            </Button>
          }
        />
        {statusMessage && (
          <p className="rounded-xl border border-warm-charcoal/12 bg-warm-cream/70 px-4 py-2.5 text-xs text-warm-charcoal">
            {statusMessage}
          </p>
        )}
      </section>

      {testResults.length > 0 && (
        <Card surface="white" padding="lg" className="space-y-3">
          <h2 className="font-serif text-xl font-medium text-warm-charcoal">Self-Test Results</h2>
          <div className="space-y-2">
            {testResults.map((item) => (
              <div
                key={item.name}
                className="flex items-start justify-between gap-3 rounded-xl border border-warm-charcoal/10 bg-warm-bg/60 px-4 py-3 text-sm"
              >
                <div className="flex items-start gap-2.5">
                  {item.passed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-warm-crimson" />
                  )}
                  <div>
                    <p className="font-medium text-warm-charcoal">{item.name}</p>
                    <p className="text-xs text-warm-muted">{item.detail}</p>
                  </div>
                </div>
                <Badge variant={item.passed ? 'success' : 'crimson'}>
                  {item.passed ? 'PASS' : 'FAIL'}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* LocalStorage Manual Test */}
        <Card surface="white" padding="lg" className="space-y-4">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-4 w-4 text-warm-crimson" />
            <h2 className="font-serif text-xl font-medium text-warm-charcoal">
              LocalStorage Subjects ({subjects.length})
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Subject Name"
              placeholder="e.g. Programming Fundamentals"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
            />
            <Input
              label="Code"
              placeholder="e.g. SE-101"
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="primary" onClick={handleAddSubject}>
              Save Subject
            </Button>
            <Button size="sm" variant="outline" onClick={downloadStructuredBackup}>
              Export JSON Backup
            </Button>
          </div>

          <ul className="space-y-2 pt-2">
            {subjects.map((sub) => (
              <li
                key={sub.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-warm-charcoal/10 bg-warm-bg/70 px-3.5 py-2.5 text-sm"
              >
                <div>
                  <span className="font-medium text-warm-charcoal">{sub.name}</span>
                  <span className="ml-2 text-xs text-warm-muted">{sub.code}</span>
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDeleteSubject(sub.id)}
                  aria-label={`Delete ${sub.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        </Card>

        {/* IndexedDB Manual Test */}
        <Card surface="white" padding="lg" className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-warm-crimson" />
            <h2 className="font-serif text-xl font-medium text-warm-charcoal">
              IndexedDB Files ({files.length})
            </h2>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-warm-charcoal">
              Upload PDF or Binary File
            </span>
            <input
              type="file"
              accept=".pdf,application/pdf,*/*"
              onChange={handleFileUpload}
              className="block w-full rounded-xl border border-warm-charcoal/15 bg-warm-bg px-3 py-2 text-xs text-warm-muted"
            />
          </label>

          <ul className="space-y-2 pt-2">
            {files.map((file) => (
              <li
                key={file.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-warm-charcoal/10 bg-warm-bg/70 px-3.5 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-warm-charcoal">{file.title}</p>
                  <p className="text-xs text-warm-muted">{file.fileSize} bytes</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => void handleDownloadFile(file.id)}>
                    Download
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => void handleDeleteFile(file.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </main>
  );
}
