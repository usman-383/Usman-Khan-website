import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CheckSquare, Pencil, Plus, Trash2, X } from 'lucide-react';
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
import { assignmentsRepo, subjectsRepo } from '../../services/localStorageService';
import type { Assignment, AssignmentStatus, Subject } from '../../types/workspace';
import { formatShortDate } from '../../utils/format';

const STATUS_OPTIONS: AssignmentStatus[] = ['Pending', 'In Progress', 'Completed'];

const STATUS_BADGE = {
  Pending: 'warning',
  'In Progress': 'crimson',
  Completed: 'success',
} as const;

/**
 * Assignments tracker module with create, edit, status updates, and delete.
 */
export function AssignmentsPage() {
  const { notify } = useToast();
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Assignment | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState<AssignmentStatus>('Pending');
  const [formError, setFormError] = useState('');

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleting, setDeleting] = useState<Assignment | null>(null);

  const loadData = () => {
    setSubjects(subjectsRepo.list().data ?? []);
    setAssignments(assignmentsRepo.list().data ?? []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setSubjectId('');
    setDueDate('');
    setStatus('Pending');
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (item: Assignment) => {
    setEditing(item);
    setTitle(item.title);
    setDescription(item.description);
    setSubjectId(item.subjectId);
    setDueDate(item.dueDate);
    setStatus(item.status);
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Assignment title is required.');
      return;
    }

    if (editing) {
      const res = assignmentsRepo.update(editing.id, {
        title: title.trim(),
        description: description.trim(),
        subjectId,
        dueDate,
        status,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update assignment.');
        return;
      }
      notify('Assignment updated.', 'success');
    } else {
      const res = assignmentsRepo.create({
        title: title.trim(),
        description: description.trim(),
        subjectId,
        dueDate,
        status,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to create assignment.');
        return;
      }
      notify('Assignment created.', 'success');
    }

    setFormOpen(false);
    loadData();
  };

  const handleStatusChange = (id: string, nextStatus: AssignmentStatus) => {
    const res = assignmentsRepo.update(id, { status: nextStatus });
    if (res.ok) {
      notify(`Status set to ${nextStatus}.`, 'success');
      loadData();
    } else {
      notify(res.error ?? 'Failed to update status.', 'error');
    }
  };

  const handleDeleteConfirm = () => {
    if (!deleting) return;
    const res = assignmentsRepo.remove(deleting.id);
    if (res.ok) {
      notify('Assignment deleted.', 'success');
      loadData();
    } else {
      notify(res.error ?? 'Delete failed.', 'error');
    }
    setDeleting(null);
  };

  const getSubjectLabel = (id: string) => {
    const match = subjects.find((s) => s.id === id);
    return match ? (match.code ? `${match.code} · ${match.name}` : match.name) : 'Unassigned';
  };

  const filtered = assignments.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q || item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    const matchesSubj = !subjectFilter || item.subjectId === subjectFilter;
    const matchesStatus = !statusFilter || item.status === statusFilter;
    return matchesQ && matchesSubj && matchesStatus;
  });

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Deadlines & Tasks"
        title="Assignments"
        description="Track coursework deadlines, subjects, and completion status."
        action={
          <Button size="sm" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={openCreate}>
            Add Assignment
          </Button>
        }
      />

      {formOpen && (
        <Card surface="white" padding="lg">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-warm-charcoal">
              {editing ? 'Edit Assignment' : 'New Assignment'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close assignment form"
              className="rounded-lg p-1.5 text-warm-muted hover:bg-warm-cream"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Assignment Title *"
                placeholder="e.g. Lab 02 — Linked List Implementation"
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
                label="Due Date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
              <Select
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as AssignmentStatus)}
                options={STATUS_OPTIONS.map((st) => ({ value: st, label: st }))}
              />
            </div>

            <Textarea
              label="Description"
              placeholder="Submission requirements, rubric, or notes…"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            {formError && <p className="text-xs font-medium text-warm-crimson">{formError}</p>}

            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setFormOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" variant="primary">
                {editing ? 'Save Changes' : 'Create Assignment'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <Input
          placeholder="Search assignments…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search assignments"
        />
        <Select
          aria-label="Filter assignments by subject"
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
          aria-label="Filter assignments by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={[
            { value: '', label: 'All Statuses' },
            ...STATUS_OPTIONS.map((st) => ({ value: st, label: st })),
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-5 w-5" />}
          title={assignments.length === 0 ? 'No assignments yet' : 'No matching assignments'}
          description="Add your upcoming coursework deadlines to track Pending, In Progress, and Completed tasks."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <Card key={item.id} surface="white" interactive className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-xl font-medium text-warm-charcoal">
                    {item.title}
                  </h3>
                  <Badge variant={STATUS_BADGE[item.status]}>{item.status}</Badge>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-warm-muted">
                  <span>
                    Subject: <strong className="font-medium text-warm-charcoal">{getSubjectLabel(item.subjectId)}</strong>
                  </span>
                  <span>
                    Due: <strong className="font-medium text-warm-charcoal">{item.dueDate ? formatShortDate(`${item.dueDate}T00:00:00`) : 'No date'}</strong>
                  </span>
                </div>
                {item.description && <p className="text-sm text-warm-muted">{item.description}</p>}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-warm-charcoal/10 pt-3">
                <select
                  aria-label={`Change status for ${item.title}`}
                  value={item.status}
                  onChange={(e) => handleStatusChange(item.id, e.target.value as AssignmentStatus)}
                  className="rounded-pill border border-warm-charcoal/15 bg-warm-bg px-3 py-1 text-xs font-medium text-warm-charcoal"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    leftIcon={<Pencil className="h-3.5 w-3.5" />}
                    onClick={() => openEdit(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                    onClick={() => setDeleting(item)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Delete Assignment"
        description={`Delete "${deleting?.title ?? ''}"?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
