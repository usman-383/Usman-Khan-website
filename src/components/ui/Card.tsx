import type { HTMLAttributes, ReactNode } from 'react';

export type CardSurface = 'white' | 'cream' | 'subtle';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: CardSurface;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const SURFACE_CLASSES: Record<CardSurface, string> = {
  white: 'bg-warm-white border-warm-charcoal/12',
  cream: 'bg-warm-cream/75 border-warm-charcoal/12',
  subtle: 'bg-warm-white/60 border-warm-charcoal/10',
};

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

/**
 * Editorial card container with thin borders and warm surface variants.
 */
export function Card({
  surface = 'white',
  interactive = false,
  padding = 'md',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-card border transition-all duration-200 ease-editorial ${SURFACE_CLASSES[surface]} ${PADDING_CLASSES[padding]} ${
        interactive ? 'hover:border-warm-charcoal/25 hover:bg-warm-white' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={`mb-4 flex items-start justify-between gap-3 ${className}`}>{children}</div>;
}

export function CardTitle({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <h3 className={`text-lg font-medium tracking-tight text-warm-charcoal ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <p className={`text-sm leading-relaxed text-warm-muted ${className}`}>{children}</p>;
}
