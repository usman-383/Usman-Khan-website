import type { TextareaHTMLAttributes } from 'react';
import { useId } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

/**
 * Accessible multiline textarea with label, helper text, and error feedback.
 */
export function Textarea({
  label,
  helperText,
  error,
  id,
  rows = 4,
  className = '',
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const feedbackId = `${textareaId}-feedback`;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label htmlFor={textareaId} className="text-xs font-medium tracking-wide text-warm-charcoal">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error || helperText ? feedbackId : undefined}
        className={`w-full rounded-xl border bg-warm-white px-3.5 py-2.5 text-sm leading-relaxed text-warm-charcoal placeholder:text-warm-muted/70 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-warm-charcoal/20 ${
          error
            ? 'border-warm-crimson focus:border-warm-crimson'
            : 'border-warm-charcoal/15 focus:border-warm-charcoal'
        } disabled:cursor-not-allowed disabled:bg-warm-cream/60 disabled:opacity-70 ${className}`}
        {...props}
      />
      {(error || helperText) && (
        <p
          id={feedbackId}
          className={`text-xs ${error ? 'text-warm-crimson' : 'text-warm-muted'}`}
        >
          {error || helperText}
        </p>
      )}
    </div>
  );
}
