import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Compass, ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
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
import { resourcesRepo, subjectsRepo } from '../../services/localStorageService';
import type { LearningResource, ResourceCategory, Subject } from '../../types/workspace';

const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Website',
  'Course',
  'Documentation',
  'Tutorial',
  'Other',
];

/**
 * Learning Resources module for curated links, courses, documentation, and tutorials.
 */
export function ResourcesPage() {
  const { notify } = useToast();
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<LearningResource | null>(null);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ResourceCategory>('Documentation');
  const [subjectId, setSubjectId] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [deleting, setDeleting] = useState<LearningResource | null>(null);

  const loadData = () => {
    setSubjects(subjectsRepo.list().data ?? []);
    setResources(resourcesRepo.list().data ?? []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setUrl('');
    setCategory('Documentation');
    setSubjectId('');
    setDescription('');
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (item: LearningResource) => {
    setEditing(item);
    setTitle(item.title);
    setUrl(item.url);
    setCategory(item.category);
    setSubjectId(item.subjectId);
    setDescription(item.description);
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Resource title is required.');
      return;
    }
    if (url.trim() && !/^https?:\/\//i.test(url.trim())) {
      setFormError('URL must start with http:// or https://.');
      return;
    }

    if (editing) {
      const res = resourcesRepo.update(editing.id, {
        title: title.trim(),
        url: url.trim(),
        category,
        subjectId,
        description: description.trim(),
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update resource.');
        return;
      }
      notify('Learning resource updated.', 'success');
    } else {
      const res = resourcesRepo.create({
        title: title.trim(),
        url: url.trim(),
        category,
        subjectId,
        description: description.trim(),
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to save resource.');
        return;
      }
      notify('Learning resource added.', 'success');
    }

    setFormOpen(false);
    loadData();
  };

  const handleDeleteConfirm = () => {
    if (!deleting) return;
    const res = resourcesRepo.remove(deleting.id);
    if (res.ok) {
      notify('Learning resource deleted.', 'success');
      loadData();
    } else {
      notify(res.error ?? 'Delete failed.', 'error');
    }
    setDeleting(null);
  };

  const getSubjectLabel = (id: string) => {
    const match = subjects.find((s) => s.id === id);
    return match ? (match.code ? `${match.code} · ${match.name}` : match.name) : 'General';
  };

  const filtered = resources.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchesQ =
      !q || item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    const matchesSubj = !subjectFilter || item.subjectId === subjectFilter;
    const matchesCat = !categoryFilter || item.category === categoryFilter;
    return matchesQ && matchesSubj && matchesCat;
  });

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="References"
        title="Learning Resources"
        description="Save helpful websites, courses, official documentation, and tutorials."
        action={
          <Button size="sm" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={openCreate}>
            Add Resource
          </Button>
        }
      />

      {formOpen && (
        <Card surface="white" padding="lg">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl font-medium text-warm-charcoal">
              {editing ? 'Edit Learning Resource' : 'New Learning Resource'}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close resource form"
              className="rounded-lg p-1.5 text-warm-muted hover:bg-warm-cream"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Title *"
                placeholder="e.g. Official Flutter Documentation"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <Input
                label="URL"
                type="url"
                placeholder="https://docs.flutter.dev"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ResourceCategory)}
                options={RESOURCE_CATEGORIES.map((c) => ({ value: c, label: c }))}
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
              label="Description"
              placeholder="Why this resource is useful or which chapters to review…"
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
                {editing ? 'Save Changes' : 'Save Resource'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <Input
          placeholder="Search resources…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search learning resources"
        />
        <Select
          aria-label="Filter resources by subject"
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
          aria-label="Filter resources by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={[
            { value: '', label: 'All Categories' },
            ...RESOURCE_CATEGORIES.map((c) => ({ value: c, label: c })),
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Compass className="h-5 w-5" />}
          title={resources.length === 0 ? 'No learning resources yet' : 'No matching resources'}
          description="Save links to courses, documentation, tutorials, and study websites."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Card key={item.id} surface="white" interactive className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-xl font-medium text-warm-charcoal">
                    {item.title}
                  </h3>
                  <Badge variant="cream">{item.category}</Badge>
                </div>
                <p className="text-xs text-warm-muted">
                  Subject: <span className="font-medium text-warm-charcoal">{getSubjectLabel(item.subjectId)}</span>
                </p>
                {item.description && <p className="text-sm text-warm-muted">{item.description}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-warm-charcoal/10 pt-3">
                {item.url && /^https?:\/\//i.test(item.url) && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" variant="primary" rightIcon={<ExternalLink className="h-3.5 w-3.5" />}>
                      Open
                    </Button>
                  </a>
                )}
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
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Delete Resource"
        description={`Delete "${deleting?.title ?? ''}"?`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
