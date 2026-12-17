import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Download, FolderOpen, Trash2, Upload } from 'lucide-react';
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
  saveFile,
} from '../../services/indexedDBService';
import { subjectsRepo } from '../../services/localStorageService';
import type { DocumentCategory, StoredFileMetadata, Subject } from '../../types/workspace';
import { formatFileSize, formatShortDate, triggerBlobDownload } from '../../utils/format';

const LIBRARY_CATEGORIES: DocumentCategory[] = [
  'Lecture Slides',
  'Assignments',
  'Past Papers',
  'Study Notes',
  'Reference Books',
  'Other',
];

/**
 * PDF Document Library module backed by IndexedDB.
 */
export function LibraryPage() {
  const { notify } = useToast();
  const [documents, setDocuments] = useState<StoredFileMetadata[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('Lecture Slides');
  const [subjectId, setSubjectId] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formError, setFormError] = useState('');
  const [uploading, setUploading] = useState(false);

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [deletingDoc, setDeletingDoc] = useState<StoredFileMetadata | null>(null);

  const loadData = async () => {
    setSubjects(subjectsRepo.list().data ?? []);
    const res = await listFileMetadata('document');
    setDocuments(res.data ?? []);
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

    if (!selectedFile) {
      setFormError('Please select a PDF file.');
      return;
    }
    if (!selectedFile.name.toLowerCase().endsWith('.pdf') && selectedFile.type !== 'application/pdf') {
      setFormError('Only PDF files are accepted.');
      return;
    }

    const docTitle = title.trim() || selectedFile.name.replace(/\.pdf$/i, '');
    setUploading(true);
    const res = await saveFile({
      kind: 'document',
      title: docTitle,
      description: description.trim(),
      category,
      subjectId,
      file: selectedFile,
    });
    setUploading(false);

    if (!res.ok) {
      setFormError(res.error ?? 'Upload failed.');
      return;
    }

    setTitle('');
    setDescription('');
    setSelectedFile(null);
    event.currentTarget.reset();
    notify('Document saved to PDF Library.', 'success');
    await loadData();
  };

  const handleDownload = async (id: string) => {
    const res = await getFileById(id);
    if (!res.ok || !res.data) {
      notify(res.error ?? 'Unable to load document.', 'error');
      return;
    }
    triggerBlobDownload(res.data.blob, res.data.fileName);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingDoc) return;
    const res = await deleteFile(deletingDoc.id);
    if (res.ok) {
      notify('Document deleted.', 'success');
      await loadData();
    } else {
      notify(res.error ?? 'Delete failed.', 'error');
    }
    setDeletingDoc(null);
  };

  const filtered = documents.filter((doc) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q ||
      doc.title.toLowerCase().includes(q) ||
      doc.fileName.toLowerCase().includes(q) ||
      doc.description.toLowerCase().includes(q);
    const matchesSubj = !subjectFilter || doc.subjectId === subjectFilter;
    const matchesCat = !categoryFilter || doc.category === categoryFilter;
    return matchesQ && matchesSubj && matchesCat;
  });

  if (loading) {
    return <LoadingState label="Loading PDF Library from IndexedDB…" />;
  }

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Documents & Slides"
        title="PDF Library"
        description="Upload, categorize, search, and download academic PDF documents stored in IndexedDB."
      />

      <Card surface="white" padding="lg">
        <form onSubmit={handleUpload} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Document Title"
              placeholder="Optional (defaults to file name)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentCategory)}
              options={LIBRARY_CATEGORIES.map((c) => ({ value: c, label: c }))}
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
              label="Description"
              placeholder="Brief notes about chapters, topics, or exam prep"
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
              Upload to Library
            </Button>
          </div>
        </form>
      </Card>

      {/* Search & Filters */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Input
          placeholder="Search documents…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search PDF documents"
        />
        <Select
          aria-label="Filter documents by subject"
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
        <Select
          aria-label="Filter documents by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={[
            { value: '', label: 'All Categories' },
            ...LIBRARY_CATEGORIES.map((c) => ({ value: c, label: c })),
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderOpen className="h-5 w-5" />}
          title={documents.length === 0 ? 'PDF Library is empty' : 'No matching documents'}
          description="Upload lecture slides, past papers, or reference books above."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc) => (
            <Card key={doc.id} surface="white" interactive className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-lg font-medium text-warm-charcoal">{doc.title}</h3>
                  <Badge variant="cream">{doc.category}</Badge>
                </div>
                <p className="text-xs text-warm-muted">
                  Subject: <span className="font-medium text-warm-charcoal">{getSubjectLabel(doc.subjectId)}</span>
                </p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-warm-muted">
                  <span className="truncate">{doc.fileName}</span>
                  <span>{formatFileSize(doc.fileSize)}</span>
                  <span>{formatShortDate(doc.createdAt)}</span>
                </div>
                {doc.description && <p className="text-sm text-warm-muted">{doc.description}</p>}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-warm-charcoal/10 pt-3">
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Download className="h-3.5 w-3.5" />}
                  onClick={() => void handleDownload(doc.id)}
                >
                  Download
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => setDeletingDoc(doc)}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deletingDoc !== null}
        title="Delete Document"
        description={`Permanently delete "${deletingDoc?.title ?? ''}" from IndexedDB?`}
        onConfirm={() => void handleDeleteConfirm()}
        onCancel={() => setDeletingDoc(null)}
      />
    </div>
  );
}
