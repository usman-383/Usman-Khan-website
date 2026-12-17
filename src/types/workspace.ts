export type AssignmentStatus = 'Pending' | 'In Progress' | 'Completed';

export type DocumentCategory =
  | 'Course Outline'
  | 'Lecture Slides'
  | 'Assignments'
  | 'Past Papers'
  | 'Study Notes'
  | 'Reference Books'
  | 'Other';

export type ResourceCategory =
  | 'Website'
  | 'Course'
  | 'Documentation'
  | 'Tutorial'
  | 'Other';

export type StoredFileKind = 'outline' | 'document' | 'other';

export interface Subject {
  id: string;
  name: string;
  code: string;
  semester: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  subjectId: string;
  dueDate: string;
  status: AssignmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface LectureNote {
  id: string;
  title: string;
  content: string;
  subjectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface LearningResource {
  id: string;
  title: string;
  url: string;
  description: string;
  category: ResourceCategory;
  subjectId: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspacePreferences {
  displayName: string;
  institution: string;
  currentSemester: string;
  compactView: boolean;
  updatedAt: string;
}

export interface StoredFileRecord {
  id: string;
  kind: StoredFileKind;
  title: string;
  description: string;
  category: DocumentCategory;
  subjectId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  blob: Blob;
  createdAt: string;
  updatedAt: string;
}

export type StoredFileMetadata = Omit<StoredFileRecord, 'blob'>;

export interface StructuredWorkspaceData {
  version: number;
  subjects: Subject[];
  assignments: Assignment[];
  notes: LectureNote[];
  resources: LearningResource[];
  preferences: WorkspacePreferences;
}

export interface StorageOperationResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}
