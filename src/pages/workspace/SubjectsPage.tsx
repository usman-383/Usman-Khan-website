import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { BookOpen, Eye, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  SectionHeading,
  Select,
  Textarea,
} from '../../components/ui';
import { useToast } from '../../contexts/ToastContext';
import { listFileMetadata } from '../../services/indexedDBService';
import { assignmentsRepo, notesRepo, subjectsRepo } from '../../services/localStorageService';
import type { StoredFileMetadata, Subject } from '../../types/workspace';
import { formatShortDate } from '../../utils/format';

/**
 * Subjects management module (CRUD, details view, search, and semester filter).
 */
export function SubjectsPage() {
  const { notify } = useToast();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [files, setFiles] = useState<StoredFileMetadata[]>([]);
  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');

  // Form modal/panel state
  const [formOpen, setFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [semester, setSemester] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  // Details & delete confirmation
  const [viewingSubject, setViewingSubject] = useState<Subject | null>(null);
  const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

  const loadData = async () => {
    const res = subjectsRepo.list();
    setSubjects(res.data ?? []);
    if (!res.ok && res.error) notify(res.error, 'error');
    const fileRes = await listFileMetadata();
    setFiles(fileRes.data ?? []);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const openCreateForm = () => {
    setEditingSubject(null);
    setName('');
    setCode('');
    setSemester('');
    setDescription('');
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (subject: Subject) => {
    setEditingSubject(subject);
    setName(subject.name);
    setCode(subject.code);
    setSemester(subject.semester);
    setDescription(subject.description);
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Subject name is required.');
      return;
    }

    if (editingSubject) {
      const res = subjectsRepo.update(editingSubject.id, {
        name: name.trim(),
        code: code.trim(),
        semester: semester.trim(),
        description: description.trim(),
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update subject.');
        return;
      }
      notify('Subject updated.', 'success');
    } else {
      const res = subjectsRepo.create({
        name: name.trim(),
        code: code.trim(),
        semester: semester.trim(),
        description: description.trim(),
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to create subject.');
        return;
      }
      notify('Subject added.', 'success');
    }

    setFormOpen(false);
    void loadData();
  };

  const handleDeleteConfirm = () => {
    if (!deletingSubject) return;
    const res = subjectsRepo.remove(deletingSubject.id);
    if (res.ok) {
      notify('Subject deleted.', 'success');
      if (viewingSubject?.id === deletingSubject.id) setViewingSubject(null);
      void loadData();
    } else {
      notify(res.error ?? 'Failed to delete subject.', 'error');
    }
    setDeletingSubject(null);
  };

  const semesters = Array.from(
    new Set(subjects.map((s) => s.semester).filter((val) => val.trim().length > 0)),
  );

  const filtered = subjects.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q);
    const matchesSem = !semesterFilter || s.semester === semesterFilter;
    return matchesSearch && matchesSem;
  });

  const allNotes = notesRepo.list().data ?? [];
  const allAssignments = assignmentsRepo.list().data ?? [];

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Academic Structure"
        title="Subjects"
        description="Manage your university courses, codes, semesters, and descriptions."
        action={
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={openCreateForm}>
            Add Subject
          </Button>
        }
      />

      {/* Create / Edit Form */}
      {formOpen && (
        <Card surface="white" padding="lg">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-warm-charcoal">
              {editingSubject ? 'Edit Subject' : 'New Subject'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close subject form"
              className="rounded-lg p-1.5 text-warm-muted hover:bg-warm-cream"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Subject Name *"
                placeholder="e.g. Programming Fundamentals"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Subject Code"
                placeholder="e.g. SE-101"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <Input
                label="Semester"
                placeholder="e.g. Semester 1"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              />
            </div>

            <Textarea
              label="Description"
              placeholder="Course scope, instructor notes, or key topics…"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            {formError && <p className="text-xs font-medium text-warm-crimson">{formError}</p>}

            <div className="flex justify-end gap-2.5">
              <Button variant="outline" size="sm" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                {editingSubject ? 'Save Changes' : 'Create Subject'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Search & Filter */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search subjects by name, code, or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search subjects"
          />
        </div>
        <Select
          aria-label="Filter by semester"
          value={semesterFilter}
          onChange={(e) => setSemesterFilter(e.target.value)}
          options={[
            { value: '', label: 'All Semesters' },
            ...semesters.map((sem) => ({ value: sem, label: sem })),
          ]}
        />
      </div>

      {/* Subjects Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title={subjects.length === 0 ? 'No subjects added yet' : 'No matching subjects'}
          description={
            subjects.length === 0
              ? 'Add your university subjects to organize course outlines, notes, assignments, and PDFs.'
              : 'Adjust your search query or semester filter.'
          }
          action={
            subjects.length === 0 ? (
              <Button size="sm" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={openCreateForm}>
                Add First Subject
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((subject) => {
            const noteCount = allNotes.filter((n) => n.subjectId === subject.id).length;
            const fileCount = files.filter((f) => f.subjectId === subject.id).length;
            return (
              <Card key={subject.id} surface="white" interactive className="flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-xl font-medium text-warm-charcoal">
                      {subject.name}
                    </h3>
                    {subject.code && <Badge variant="cream">{subject.code}</Badge>}
                  </div>
                  {subject.semester && (
                    <p className="text-xs font-medium text-warm-crimson">{subject.semester}</p>
                  )}
                  <p className="line-clamp-2 text-sm text-warm-muted">
                    {subject.description || 'No description provided.'}
                  </p>
                  <div className="flex gap-4 text-xs text-warm-muted">
                    <span>{noteCount} note(s)</span>
                    <span>{fileCount} file(s)</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-warm-charcoal/10 pt-3">
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Eye className="h-3.5 w-3.5" />}
                    onClick={() => setViewingSubject(subject)}
                  >
                    Details
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Pencil className="h-3.5 w-3.5" />}
                    onClick={() => openEditForm(subject)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                    onClick={() => setDeletingSubject(subject)}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {viewingSubject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="subject-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-warm-charcoal/40 p-4 backdrop-blur-sm"
        >
          <Card surface="white" padding="lg" className="w-full max-w-lg space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {viewingSubject.code && <Badge variant="crimson">{viewingSubject.code}</Badge>}
                  {viewingSubject.semester && <Badge variant="cream">{viewingSubject.semester}</Badge>}
                </div>
                <h2 id="subject-detail-title" className="mt-2 font-serif text-2xl font-medium text-warm-charcoal">
                  {viewingSubject.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setViewingSubject(null)}
                aria-label="Close subject details"
                className="rounded-lg p-1.5 text-warm-muted hover:bg-warm-cream"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-warm-muted">
              {viewingSubject.description || 'No description added for this subject.'}
            </p>

            <div className="grid grid-cols-3 gap-3 rounded-xl border border-warm-charcoal/10 bg-warm-bg/70 p-3 text-center text-xs">
              <div>
                <p className="font-serif text-xl font-medium text-warm-charcoal">
                  {files.filter((f) => f.subjectId === viewingSubject.id).length}
                </p>
                <p className="text-warm-muted">Files</p>
              </div>
              <div>
                <p className="font-serif text-xl font-medium text-warm-charcoal">
                  {allNotes.filter((n) => n.subjectId === viewingSubject.id).length}
                </p>
                <p className="text-warm-muted">Notes</p>
              </div>
              <div>
                <p className="font-serif text-xl font-medium text-warm-charcoal">
                  {allAssignments.filter((a) => a.subjectId === viewingSubject.id).length}
                </p>
                <p className="text-warm-muted">Assignments</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-warm-charcoal/10 pt-3 text-xs text-warm-muted">
              <span>Created {formatShortDate(viewingSubject.createdAt)}</span>
              <Button size="sm" variant="primary" onClick={() => setViewingSubject(null)}>
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={deletingSubject !== null}
        title="Delete Subject"
        description={`Delete "${deletingSubject?.name ?? ''}"? Linked notes, assignments, and uploaded PDFs will remain saved as Unassigned.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingSubject(null)}
      />
    </div>
  );
}
