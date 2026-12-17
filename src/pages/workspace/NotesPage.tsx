import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { NotebookPen, Plus, Trash2 } from 'lucide-react';
import {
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
import { notesRepo, subjectsRepo } from '../../services/localStorageService';
import type { LectureNote, Subject } from '../../types/workspace';
import { formatShortDate } from '../../utils/format';

/**
 * Lecture Notes module with split list/editor view and creation/update timestamps.
 */
export function NotesPage() {
  const { notify } = useToast();
  const [notes, setNotes] = useState<LectureNote[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<LectureNote | null>(null);

  const loadData = () => {
    setSubjects(subjectsRepo.list().data ?? []);
    const res = notesRepo.list();
    setNotes(res.data ?? []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectNote = (note: LectureNote | null) => {
    setFormError('');
    if (!note) {
      setSelectedId(null);
      setTitle('');
      setSubjectId('');
      setContent('');
      return;
    }
    setSelectedId(note.id);
    setTitle(note.title);
    setSubjectId(note.subjectId);
    setContent(note.content);
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter a note title.');
      return;
    }
    if (!content.trim()) {
      setFormError('Please enter note content.');
      return;
    }

    if (selectedId) {
      const res = notesRepo.update(selectedId, {
        title: title.trim(),
        subjectId,
        content: content.trim(),
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update note.');
        return;
      }
      notify('Lecture note updated.', 'success');
    } else {
      const res = notesRepo.create({
        title: title.trim(),
        subjectId,
        content: content.trim(),
      });
      if (!res.ok || !res.data) {
        setFormError(res.error ?? 'Failed to create note.');
        return;
      }
      setSelectedId(res.data.id);
      notify('Lecture note saved.', 'success');
    }

    loadData();
  };

  const handleDeleteConfirm = () => {
    if (!confirmDelete) return;
    const res = notesRepo.remove(confirmDelete.id);
    if (res.ok) {
      notify('Lecture note deleted.', 'success');
      if (selectedId === confirmDelete.id) selectNote(null);
      loadData();
    } else {
      notify(res.error ?? 'Delete failed.', 'error');
    }
    setConfirmDelete(null);
  };

  const getSubjectLabel = (id: string) => {
    const match = subjects.find((s) => s.id === id);
    return match ? (match.code ? `${match.code} · ${match.name}` : match.name) : 'General';
  };

  const filtered = notes.filter((n) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
    const matchesSubj = !subjectFilter || n.subjectId === subjectFilter;
    return matchesQ && matchesSubj;
  });

  const activeNote = notes.find((n) => n.id === selectedId) ?? null;

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Study Archive"
        title="Lecture Notes"
        description="Write, search, and organize lecture notes linked to your subjects."
        action={
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => selectNote(null)}
          >
            New Note
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            placeholder="Search lecture notes…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search lecture notes"
          />
        </div>
        <Select
          aria-label="Filter notes by subject"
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

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Notes List */}
        <div className="space-y-2.5 lg:col-span-4">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<NotebookPen className="h-5 w-5" />}
              title={notes.length === 0 ? 'No notes yet' : 'No matching notes'}
              description="Create a lecture note using the editor."
            />
          ) : (
            <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
              {filtered.map((note) => {
                const isSelected = note.id === selectedId;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => selectNote(note)}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-warm-charcoal bg-warm-white'
                        : 'border-warm-charcoal/12 bg-warm-white/65 hover:bg-warm-white'
                    }`}
                  >
                    <p className="truncate text-sm font-medium text-warm-charcoal">{note.title}</p>
                    <p className="mt-0.5 truncate text-xs text-warm-crimson">
                      {getSubjectLabel(note.subjectId)}
                    </p>
                    <p className="mt-1 text-[11px] text-warm-muted">
                      Updated {formatShortDate(note.updatedAt)}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Editor */}
        <div className="lg:col-span-8">
          <Card surface="white" padding="lg">
            <form onSubmit={handleSave} className="space-y-4" noValidate>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm-charcoal/10 pb-3">
                <h2 className="font-serif text-xl font-medium text-warm-charcoal">
                  {activeNote ? 'Edit Lecture Note' : 'Create Lecture Note'}
                </h2>
                {activeNote && (
                  <div className="flex gap-3 text-[11px] text-warm-muted">
                    <span>Created {formatShortDate(activeNote.createdAt)}</span>
                    <span>Updated {formatShortDate(activeNote.updatedAt)}</span>
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Note Title *"
                  placeholder="e.g. Week 2 — Control Flow & Loops"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
                <Select
                  label="Subject"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  options={[
                    { value: '', label: 'General / Unassigned' },
                    ...subjects.map((s) => ({
                      value: s.id,
                      label: s.code ? `${s.code} · ${s.name}` : s.name,
                    })),
                  ]}
                />
              </div>

              <Textarea
                label="Content *"
                placeholder="Write structured lecture notes, definitions, and key takeaways…"
                rows={10}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />

              {formError && <p className="text-xs font-medium text-warm-crimson">{formError}</p>}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div>
                  {activeNote && (
                    <Button
                      size="sm"
                      variant="danger"
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => setConfirmDelete(activeNote)}
                    >
                      Delete Note
                    </Button>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => selectNote(null)}>
                    Clear
                  </Button>
                  <Button type="submit" size="sm" variant="primary">
                    {activeNote ? 'Update Note' : 'Save Note'}
                  </Button>
                </div>
              </div>
            </form>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete Lecture Note"
        description={`Delete "${confirmDelete?.title ?? ''}"?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
