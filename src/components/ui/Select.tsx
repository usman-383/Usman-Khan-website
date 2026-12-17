import type { SelectHTMLAttributes } from 'react';
import { useId } from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options?: SelectOption[];
}

/**
 * Accessible select dropdown matching the Warm Minimalism form style.
 */
export function Select({
  label,
  helperText,
  error,
  options,
  id,
  className = '',
  children,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const feedbackId = `${selectId}-feedback`;

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-xs font-medium tracking-wide text-warm-charcoal">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={Boolean(error)}
          aria-describedby={error || helperText ? feedbackId : undefined}
          className={`min-h-[42px] w-full appearance-none rounded-xl border bg-warm-white py-2 pl-3.5 pr-9 text-sm text-warm-charcoal transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-warm-charcoal/20 ${
            error
              ? 'border-warm-crimson focus:border-warm-crimson'
              : 'border-warm-charcoal/15 focus:border-warm-charcoal'
          } disabled:cursor-not-allowed disabled:bg-warm-cream/60 disabled:opacity-70 ${className}`}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-muted"
          aria-hidden="true"
        />
      </div>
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
