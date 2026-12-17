import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Download, FileText, RefreshCw, Trash2, Upload } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  LoadingState,
  SectionHeading,
  Select,
} from '../../components/ui';
import { useToast } from '../../contexts/ToastContext';
import {
  deleteFile,
  getFileById,
  listFileMetadata,
  replaceFileBlob,
  saveFile,
} from '../../services/indexedDBService';
import { subjectsRepo } from '../../services/localStorageService';
import type { StoredFileMetadata, Subject } from '../../types/workspace';
import { formatFileSize, formatShortDate, triggerBlobDownload } from '../../utils/format';

/**
 * Course Outlines module backed by IndexedDB for PDF storage.
 */
export function OutlinesPage() {
  const { notify } = useToast();
  const [outlines, setOutlines] = useState<StoredFileMetadata[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formError, setFormError] = useState('');
  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [deletingFile, setDeletingFile] = useState<StoredFileMetadata | null>(null);

  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const loadData = async () => {
    setSubjects(subjectsRepo.list().data ?? []);
    const res = await listFileMetadata('outline');
    setOutlines(res.data ?? []);
    if (!res.ok && res.error) notify(res.error, 'error');
    setLoading(false);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const getSubjectLabel = (id: string) => {
    const match = subjects.find((s) => s.id === id);
    return match ? (match.code ? `${match.code} · ${match.name}` : match.name) : 'Unassigned';
  };

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter an outline title.');
      return;
    }
    if (!selectedFile) {
      setFormError('Please select a PDF file.');
      return;
    }
    if (!selectedFile.name.toLowerCase().endsWith('.pdf') && selectedFile.type !== 'application/pdf') {
      setFormError('Only PDF files are accepted.');
      return;
    }

    setUploading(true);
    const res = await saveFile({
      kind: 'outline',
      title: title.trim(),
      description: description.trim(),
      category: 'Course Outline',
      subjectId,
      file: selectedFile,
    });
    setUploading(false);

    if (!res.ok) {
      setFormError(res.error ?? 'Failed to upload outline.');
      return;
    }

    setTitle('');
    setSubjectId('');
    setDescription('');
    setSelectedFile(null);
    event.currentTarget.reset();
    notify('Course outline saved to IndexedDB.', 'success');
    await loadData();
  };

  const handleDownload = async (id: string) => {
    const res = await getFileById(id);
    if (!res.ok || !res.data) {
      notify(res.error ?? 'Unable to load PDF.', 'error');
      return;
    }
    triggerBlobDownload(res.data.blob, res.data.fileName);
  };

  const triggerReplace = (id: string) => {
    setReplacingId(id);
    replaceInputRef.current?.click();
  };

  const handleReplaceChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !replacingId) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      notify('Please select a valid PDF file.', 'error');
      setReplacingId(null);
      return;
    }

    const res = await replaceFileBlob(replacingId, file);
    setReplacingId(null);
    if (res.ok) {
      notify('Course outline PDF replaced.', 'success');
      await loadData();
    } else {
      notify(res.error ?? 'Failed to replace PDF.', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingFile) return;
    const res = await deleteFile(deletingFile.id);
    if (res.ok) {
      notify('Course outline deleted.', 'success');
      await loadData();
    } else {
      notify(res.error ?? 'Failed to delete outline.', 'error');
    }
    setDeletingFile(null);
  };

  const filtered = outlines.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.fileName.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    const matchesSubj = !subjectFilter || item.subjectId === subjectFilter;
    return matchesQ && matchesSubj;
  });

  if (loading) {
    return <LoadingState label="Loading course outlines from IndexedDB…" />;
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Syllabi & Schedules"
        title="Course Outlines"
        description="Upload PDF course outlines, link them to subjects, and replace or download them anytime."
      />

      {/* Upload Form */}
      <Card surface="white" padding="lg">
        <form onSubmit={handleUpload} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Outline Title *"
              placeholder="e.g. Programming Fundamentals Syllabus"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <Select
              label="Subject"
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              options={[
                { value: '', label: 'Unassigned' },
                ...subjects.map((s) => ({
                  value: s.id,
                  label: s.code ? `${s.code} · ${s.name}` : s.name,
                })),
              ]}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Notes / Description"
              placeholder="Optional semester or instructor notes"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium tracking-wide text-warm-charcoal">
                PDF File (.pdf) *
              </label>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                className="min-h-[42px] w-full rounded-xl border border-warm-charcoal/15 bg-warm-bg/70 px-3 py-2 text-xs text-warm-muted"
                required
              />
            </div>
          </div>

          {formError && <p className="text-xs font-medium text-warm-crimson">{formError}</p>}

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={uploading}
              leftIcon={<Upload className="h-3.5 w-3.5" />}
            >
              Upload Course Outline
            </Button>
          </div>
        </form>
      </Card>

      {/* Hidden input for Replace PDF */}
      <input
        ref={replaceInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleReplaceChange}
        className="hidden"
      />

      {/* Search & Filter */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search outlines by title or file name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search course outlines"
          />
        </div>
        <Select
          aria-label="Filter outlines by subject"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          options={[
            { value: '', label: 'All Subjects' },
            ...subjects.map((s) => ({
              value: s.id,
              label: s.code ? `${s.code} · ${s.name}` : s.name,
            })),
          ]}
        />
      </div>

      {/* Outlines Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-5 w-5" />}
          title={outlines.length === 0 ? 'No course outlines uploaded' : 'No matching course outlines'}
          description="Upload a PDF syllabus above to keep course outlines organized by subject."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <Card key={item.id} surface="white" interactive className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-xl font-medium text-warm-charcoal">{item.title}</h3>
                  <Badge variant="crimson">PDF</Badge>
                </div>
                <p className="text-xs font-medium text-warm-muted">
                  Subject: <span className="text-warm-charcoal">{getSubjectLabel(item.subjectId)}</span>
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-warm-muted">
                  <span>{item.fileName}</span>
                  <span>{formatFileSize(item.fileSize)}</span>
                  <span>Updated {formatShortDate(item.updatedAt)}</span>
                </div>
                {item.description && <p className="text-sm text-warm-muted">{item.description}</p>}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-warm-charcoal/10 pt-3">
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => void handleDownload(item.id)}
                >
                  Download
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                  onClick={() => triggerReplace(item.id)}
                >
                  Replace PDF
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => setDeletingFile(item)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deletingFile !== null}
        title="Delete Course Outline"
        description={`Permanently delete "${deletingFile?.title ?? ''}" from IndexedDB?`}
        onConfirm={() => void handleDeleteConfirm()}
        onCancel={() => setDeletingFile(null)}
      />
    </div>
  );
}
