import { ExternalLink, Github, Smartphone } from 'lucide-react';
import type { FlutterProject } from '../../types/portfolio';
import { Badge, Card } from '../ui';

export interface ProjectCardProps {
  project: FlutterProject;
}

const STATUS_VARIANT = {
  Completed: 'success',
  'In Progress': 'crimson',
  Prototype: 'warning',
} as const;

/**
 * Reusable card for showcasing an approved Flutter project.
 */
export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Card surface="white" interactive className="flex h-full flex-col justify-between gap-5">
      <div className="space-y-4">
        {/* Preview Placeholder */}
        <div className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border border-warm-charcoal/10 bg-warm-cream/65 px-4 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-warm-charcoal/12 bg-warm-white text-warm-crimson">
            <Smartphone className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-xs font-medium text-warm-charcoal">{project.name}</span>
          <span className="text-[11px] text-warm-muted">Preview / Screenshot Placeholder</span>
        </div>

        {/* Title & Status */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl font-medium tracking-tight text-warm-charcoal">
            {project.name}
          </h3>
          <Badge variant={STATUS_VARIANT[project.status]}>{project.status}</Badge>
        </div>

        {/* Description */}
        <p className="text-sm leading-relaxed text-warm-muted">{project.shortDescription}</p>

        {/* Technologies */}
        <div className="flex flex-wrap gap-1.5">
          {project.technologies.map((tech) => (
            <Badge key={tech} variant="cream">
              {tech}
            </Badge>
          ))}
        </div>
      </div>

      {/* Optional Verified Links */}
      <div className="flex flex-wrap items-center gap-3 border-t border-warm-charcoal/10 pt-4 text-xs">
        {project.githubUrl ? (
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-warm-charcoal transition-colors hover:text-warm-crimson"
          >
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub</span>
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-warm-muted">
            <Github className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub link not added</span>
          </span>
        )}

        {project.liveDemoUrl && (
          <a
            href={project.liveDemoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-warm-charcoal transition-colors hover:text-warm-crimson"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Live Demo</span>
          </a>
        )}
      </div>
    </Card>
  );
}
