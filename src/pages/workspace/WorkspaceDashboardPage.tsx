import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  NotebookPen,
  Plus,
} from 'lucide-react';
import { Badge, Button, Card, EmptyState, LoadingState, SectionHeading } from '../../components/ui';
import { listFileMetadata } from '../../services/indexedDBService';
import {
  assignmentsRepo,
  getPreferences,
  notesRepo,
  subjectsRepo,
} from '../../services/localStorageService';
import type { Assignment, LectureNote, StoredFileMetadata, Subject } from '../../types/workspace';
import { formatShortDate } from '../../utils/format';

interface ActivityItem {
  id: string;
  kind: 'Subject' | 'Assignment' | 'Note' | 'Document';
  title: string;
  timestamp: string;
  to: string;
}

/**
 * Academic Workspace Dashboard computing live statistics from LocalStorage and IndexedDB.
 */
export function WorkspaceDashboardPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [notes, setNotes] = useState<LectureNote[]>([]);
  const [files, setFiles] = useState<StoredFileMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  const prefs = getPreferences().data;

  useEffect(() => {
    let active = true;
    const load = async () => {
      setSubjects(subjectsRepo.list().data ?? []);
      setAssignments(assignmentsRepo.list().data ?? []);
      setNotes(notesRepo.list().data ?? []);
      const fileRes = await listFileMetadata();
      if (active) {
        setFiles(fileRes.data ?? []);
        setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const pendingAssignments = assignments.filter((a) => a.status !== 'Completed');
  const completedAssignments = assignments.filter((a) => a.status === 'Completed');

  const stats = [
    { label: 'Total Subjects', value: subjects.length, icon: BookOpen, to: '/workspace/subjects' },
    { label: 'Total Assignments', value: assignments.length, icon: Clock, to: '/workspace/assignments' },
    { label: 'Pending Assignments', value: pendingAssignments.length, icon: Clock, to: '/workspace/assignments' },
    { label: 'Completed Assignments', value: completedAssignments.length, icon: CheckCircle2, to: '/workspace/assignments' },
    { label: 'Total Notes', value: notes.length, icon: NotebookPen, to: '/workspace/notes' },
    { label: 'Uploaded Documents', value: files.length, icon: FileText, to: '/workspace/library' },
  ];

  const recentActivity: ActivityItem[] = [
    ...subjects.map((s) => ({
      id: s.id,
      kind: 'Subject' as const,
      title: s.code ? `${s.code} · ${s.name}` : s.name,
      timestamp: s.updatedAt,
      to: '/workspace/subjects',
    })),
    ...assignments.map((a) => ({
      id: a.id,
      kind: 'Assignment' as const,
      title: a.title,
      timestamp: a.updatedAt,
      to: '/workspace/assignments',
    })),
    ...notes.map((n) => ({
      id: n.id,
      kind: 'Note' as const,
      title: n.title,
      timestamp: n.updatedAt,
      to: '/workspace/notes',
    })),
    ...files.map((f) => ({
      id: f.id,
      kind: 'Document' as const,
      title: f.title,
      timestamp: f.updatedAt,
      to: f.kind === 'outline' ? '/workspace/outlines' : '/workspace/library',
    })),
  ]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 6);

  if (loading) {
    return <LoadingState label="Loading academic workspace statistics…" />;
  }

  return (
    <div className="space-y-10">
      <SectionHeading
        eyebrow={prefs?.currentSemester || 'Academic Workspace'}
        title="Dashboard"
        description="Live summary of your subjects, assignments, lecture notes, and uploaded PDFs."
        action={
          <Link to="/workspace/subjects">
            <Button size="sm" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />}>
              Add Subject
            </Button>
          </Link>
        }
      />

      {/* Live Statistics */}
      <section aria-label="Workspace statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} to={stat.to}>
              <Card surface="white" interactive padding="md" className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-warm-muted">{stat.label}</p>
                  <p className="mt-2 font-serif text-3xl font-medium text-warm-charcoal">
                    {stat.value}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-warm-charcoal/10 bg-warm-cream text-warm-crimson">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </Card>
            </Link>
          );
        })}
      </section>

      {/* Recent Activity */}
      <section aria-label="Recent activity" className="space-y-4">
        <h2 className="font-serif text-2xl font-medium text-warm-charcoal">Recent Activity</h2>
        {recentActivity.length === 0 ? (
          <EmptyState
            title="No workspace activity yet"
            description="Start by adding your university subjects, uploading course outlines, or creating lecture notes."
            action={
              <Link to="/workspace/subjects">
                <Button size="sm" variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />}>
                  Create First Subject
                </Button>
              </Link>
            }
          />
        ) : (
          <Card surface="white" padding="sm">
            <ul className="divide-y divide-warm-charcoal/10">
              {recentActivity.map((item) => (
                <li key={`${item.kind}_${item.id}`}>
                  <Link
                    to={item.to}
                    className="flex items-center justify-between gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-warm-bg/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-warm-charcoal">{item.title}</p>
                      <p className="text-xs text-warm-muted">Updated {formatShortDate(item.timestamp)}</p>
                    </div>
                    <Badge variant="cream">{item.kind}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>
    </div>
  );
}
