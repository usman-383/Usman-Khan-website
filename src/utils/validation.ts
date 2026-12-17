import type {
  Assignment,
  AssignmentStatus,
  LearningResource,
  LectureNote,
  ResourceCategory,
  Subject,
  WorkspacePreferences,
} from '../types/workspace';

const ASSIGNMENT_STATUSES: AssignmentStatus[] = ['Pending', 'In Progress', 'Completed'];
const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Website',
  'Course',
  'Documentation',
  'Tutorial',
  'Other',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

export function isValidSubject(value: unknown): value is Subject {
  if (!isRecord(value)) return false;
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    isString(value.code) &&
    isString(value.semester) &&
    isString(value.description) &&
    isString(value.createdAt) &&
    isString(value.updatedAt)
  );
}

export function isValidAssignment(value: unknown): value is Assignment {
  if (!isRecord(value)) return false;
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isString(value.description) &&
    isString(value.subjectId) &&
    isString(value.dueDate) &&
    ASSIGNMENT_STATUSES.includes(value.status as AssignmentStatus) &&
    isString(value.createdAt) &&
    isString(value.updatedAt)
  );
}

export function isValidLectureNote(value: unknown): value is LectureNote {
  if (!isRecord(value)) return false;
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isString(value.content) &&
    isString(value.subjectId) &&
    isString(value.createdAt) &&
    isString(value.updatedAt)
  );
}

export function isValidLearningResource(value: unknown): value is LearningResource {
  if (!isRecord(value)) return false;
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isString(value.url) &&
    isString(value.description) &&
    RESOURCE_CATEGORIES.includes(value.category as ResourceCategory) &&
    isString(value.subjectId) &&
    isString(value.createdAt) &&
    isString(value.updatedAt)
  );
}

export function isValidWorkspacePreferences(value: unknown): value is WorkspacePreferences {
  if (!isRecord(value)) return false;
  return (
    isString(value.displayName) &&
    isString(value.institution) &&
    isString(value.currentSemester) &&
    typeof value.compactView === 'boolean' &&
    isString(value.updatedAt)
  );
}

/**
 * Filters an unknown array down to valid records using the provided type guard.
 */
export function sanitizeRecordArray<T>(
  raw: unknown,
  guard: (item: unknown) => item is T,
): { items: T[]; droppedCount: number } {
  if (!Array.isArray(raw)) {
    return { items: [], droppedCount: raw === undefined ? 0 : 1 };
  }
  const items: T[] = [];
  let droppedCount = 0;
  for (const entry of raw) {
    if (guard(entry)) {
      items.push(entry);
    } else {
      droppedCount += 1;
    }
  }
  return { items, droppedCount };
}
