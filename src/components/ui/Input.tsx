import type { InputHTMLAttributes } from 'react';
import { useId } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

/**
 * Accessible text input with label, helper text, and error feedback.
 */
export function Input({
  label,
  helperText,
  error,
  id,
  className = '',
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const feedbackId = `${inputId}-feedback`;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-medium tracking-wide text-warm-charcoal">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error || helperText ? feedbackId : undefined}
        className={`min-h-[42px] w-full rounded-xl border bg-warm-white px-3.5 py-2 text-sm text-warm-charcoal placeholder:text-warm-muted/70 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-warm-charcoal/20 ${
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
