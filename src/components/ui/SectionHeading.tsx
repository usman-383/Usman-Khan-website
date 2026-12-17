import type { ReactNode } from 'react';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

/**
 * Editorial section header with optional eyebrow, description, and right-aligned action.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = 'left',
  className = '',
}: SectionHeadingProps) {
  const isCentered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-4 ${
        isCentered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'
      } ${className}`}
    >
      <div className={isCentered ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && (
          <div
            className={`mb-2.5 inline-flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.12em] text-warm-muted ${
              isCentered ? 'justify-center' : ''
            }`}
          >
            <span className="h-px w-5 bg-warm-crimson/70" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
        )}
        <h2 className="font-serif text-2xl font-medium tracking-tight text-warm-charcoal sm:text-3xl lg:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-2.5 text-sm leading-relaxed text-warm-muted sm:text-base">
            {description}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
