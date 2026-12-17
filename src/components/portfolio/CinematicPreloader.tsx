export interface CinematicPreloaderProps {
  visible: boolean;
  progress: number;
  statusNote: string;
  onSkip: () => void;
}

/**
 * Original Warm Minimalism curtain preloader for Usman-khan.
 */
export function CinematicPreloader({
  visible,
  progress,
  statusNote,
  onSkip,
}: CinematicPreloaderProps) {
  const clamped = Math.round(Math.min(100, Math.max(0, progress)));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Usman-khan portfolio"
      className={`fixed inset-0 z-50 flex flex-col justify-between bg-warm-bg px-6 py-8 text-warm-charcoal transition-all duration-700 ease-editorial sm:px-12 sm:py-10 ${
        visible ? 'visible opacity-100' : 'pointer-events-none invisible opacity-0'
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-warm-muted">
        <span className="inline-flex items-center gap-2 font-medium text-warm-charcoal">
          <span className="h-2 w-2 rounded-full bg-warm-crimson" aria-hidden="true" />
          Usman-khan
        </span>
        <span>Peshawar, Pakistan</span>
      </div>

      {/* Center Monogram & Progress */}
      <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-warm-charcoal/15 bg-warm-cream/80 font-serif text-2xl font-medium text-warm-crimson">
          UK
        </div>
        <h2 className="font-serif text-3xl font-medium tracking-tight text-warm-charcoal sm:text-4xl">
          Usman Khan
        </h2>
        <p className="mt-1.5 text-xs uppercase tracking-[0.14em] text-warm-muted">
          Software Developer · IMSciences
        </p>

        <div className="mt-8 w-full space-y-2">
          <div className="flex items-center justify-between text-xs tabular-nums text-warm-muted">
            <span>{statusNote}</span>
            <span className="font-medium text-warm-charcoal">{clamped}%</span>
          </div>
          <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-warm-charcoal/12">
            <div
              className="absolute inset-y-0 left-0 bg-warm-crimson transition-all duration-150 ease-linear"
              style={{ width: `${clamped}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onSkip}
          className="min-h-[38px] rounded-pill border border-warm-charcoal/20 bg-warm-white/70 px-5 text-xs font-medium text-warm-charcoal transition-colors duration-200 hover:border-warm-charcoal hover:bg-warm-charcoal hover:text-warm-white"
        >
          Skip Intro
        </button>
      </div>
    </div>
  );
}
