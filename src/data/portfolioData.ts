import type { FlutterProject, SkillCategory, SocialLinkItem } from '../types/portfolio';

export const OWNER_PROFILE = {
  brand: 'Usman-khan',
  name: 'Usman Khan',
  role: 'Software Developer',
  education: 'BS Software Engineering',
  institution: 'Institute of Management Sciences (IMSciences), Peshawar',
  enrollmentYear: '2025',
  location: 'Peshawar, Pakistan',
  email: 'kha9.usman@gmail.com',
  intro:
    'Software Developer and BS Software Engineering student at IMSciences, Peshawar, focused on building clean mobile interfaces with Flutter and strengthening core software engineering fundamentals.',
} as const;

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    title: 'Programming Languages',
    items: ['Dart', 'C++', 'JavaScript', 'Python', 'HTML', 'CSS'],
  },
  {
    id: 'frameworks-tools',
    title: 'Frameworks & Tools',
    items: ['Flutter', 'Node.js', 'Git', 'VS Code', 'Android Studio', 'Figma'],
  },
];

export const FLUTTER_PROJECTS: FlutterProject[] = [
  {
    id: 'hello-ui-app',
    name: 'Hello UI App',
    shortDescription:
      'Foundational Flutter user interface application focused on layout structure, typography, and widget composition.',
    technologies: ['Flutter', 'Dart'],
    status: 'Completed',
    featured: true,
  },
  {
    id: 'calculator-app',
    name: 'Calculator App',
    shortDescription:
      'Flutter calculator application implementing arithmetic operations, button grid layout, and interactive state updates.',
    technologies: ['Flutter', 'Dart'],
    status: 'Completed',
    featured: true,
  },
  {
    id: 'todo-application',
    name: 'To-Do Application',
    shortDescription:
      'Task management Flutter application for creating, organizing, and tracking daily to-do items.',
    technologies: ['Flutter', 'Dart'],
    status: 'Completed',
    featured: true,
  },
  {
    id: 'profile-application',
    name: 'Profile Application',
    shortDescription:
      'Personal profile screen built in Flutter featuring structured contact sections, cards, and responsive spacing.',
    technologies: ['Flutter', 'Dart'],
    status: 'Completed',
  },
  {
    id: 'gomoon-app',
    name: 'GoMoon App',
    shortDescription:
      'Flutter mobile interface concept designed around clean visual hierarchy, custom styling, and interactive controls.',
    technologies: ['Flutter', 'Dart'],
    status: 'Completed',
  },
];

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'github',
    label: 'GitHub',
    url: 'https://github.com/usman-383',
    placeholderNote: '',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: 'https://linkedin.com/in/usman-khan-x5',
    placeholderNote: '',
  },
];
