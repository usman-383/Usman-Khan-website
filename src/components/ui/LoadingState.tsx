import { Loader2 } from 'lucide-react';

export interface LoadingStateProps {
  label?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Calm editorial loading indicator for async storage and route transitions.
 */
export function LoadingState({
  label = 'Loading…',
  compact = false,
  className = '',
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 rounded-card border border-warm-charcoal/10 bg-warm-white/60 text-center ${
        compact ? 'px-4 py-6' : 'px-6 py-12'
      } ${className}`}
    >
      <Loader2 className="h-5 w-5 animate-spin text-warm-crimson" aria-hidden="true" />
      <p className="text-sm text-warm-muted">{label}</p>
    </div>
  );
}
