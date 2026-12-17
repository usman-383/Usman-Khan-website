import type { ReactNode } from 'react';

export type BadgeVariant = 'neutral' | 'cream' | 'crimson' | 'success' | 'warning';

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-warm-charcoal/5 text-warm-charcoal border-warm-charcoal/12',
  cream: 'bg-warm-cream text-warm-charcoal border-warm-charcoal/12',
  crimson: 'bg-warm-crimson/10 text-warm-crimson border-warm-crimson/20',
  success: 'bg-emerald-900/10 text-emerald-900 border-emerald-900/20',
  warning: 'bg-amber-900/10 text-amber-900 border-amber-900/20',
};

/**
 * Compact pill badge for technologies, categories, and academic statuses.
 */
export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-pill border px-2.5 py-0.5 text-xs font-medium tracking-tight ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
