import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-warm-charcoal text-warm-white hover:bg-warm-charcoal/90 border border-warm-charcoal',
  secondary:
    'bg-warm-cream text-warm-charcoal hover:bg-warm-cream/80 border border-warm-charcoal/15',
  accent:
    'bg-warm-crimson text-warm-white hover:bg-warm-crimson-hover border border-warm-crimson',
  outline:
    'bg-warm-white/70 text-warm-charcoal hover:bg-warm-white border border-warm-charcoal/20',
  ghost:
    'bg-transparent text-warm-muted hover:text-warm-charcoal hover:bg-warm-charcoal/5 border border-transparent',
  danger:
    'bg-warm-crimson/10 text-warm-crimson hover:bg-warm-crimson hover:text-warm-white border border-warm-crimson/25',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[34px] px-3.5 text-xs gap-1.5',
  md: 'min-h-[40px] px-5 text-sm gap-2',
  lg: 'min-h-[46px] px-6 text-sm sm:text-base gap-2.5',
};

/**
 * Reusable pill-styled button following the X-47 Warm Minimalism design system.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center rounded-pill font-medium tracking-tight transition-all duration-200 ease-editorial focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warm-charcoal focus-visible:ring-offset-2 focus-visible:ring-offset-warm-bg disabled:cursor-not-allowed disabled:opacity-55 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
}
