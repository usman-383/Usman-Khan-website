export type ProjectStatus = 'Completed' | 'In Progress' | 'Prototype';

export interface FlutterProject {
  id: string;
  name: string;
  shortDescription: string;
  technologies: string[];
  status: ProjectStatus;
  githubUrl?: string;
  liveDemoUrl?: string;
  featured?: boolean;
}

export interface SkillCategory {
  id: string;
  title: string;
  items: string[];
}

export interface SocialLinkItem {
  id: 'github' | 'linkedin';
  label: string;
  url?: string;
  placeholderNote: string;
}
