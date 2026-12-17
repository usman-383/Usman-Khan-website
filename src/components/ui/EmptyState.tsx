import type { ReactNode } from 'react';
import { FolderOpen } from 'lucide-react';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Editorial empty state container with dashed border, icon, and optional action.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-card border border-dashed border-warm-charcoal/20 bg-warm-white/55 px-6 py-12 text-center ${className}`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-warm-charcoal/10 bg-warm-cream text-warm-muted">
        {icon || <FolderOpen className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="text-base font-medium text-warm-charcoal">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-warm-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
