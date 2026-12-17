import { Link } from 'react-router-dom';

/**
 * Editorial footer for public X-47 portfolio pages.
 */
export function Footer() {
  return (
    <footer className="border-t border-warm-charcoal/12 bg-warm-bg">
      <div className="x47-container flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-warm-crimson" aria-hidden="true" />
            <span className="font-serif text-base font-medium text-warm-charcoal">Usman-khan</span>
            <span className="text-sm text-warm-muted">— Portfolio &amp; Academic Workspace</span>
          </div>
          <p className="mt-1.5 text-xs text-warm-muted">
            Software Developer · BS Software Engineering, IMSciences Peshawar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-warm-muted">
          <Link to="/" className="transition-colors hover:text-warm-charcoal">
            Home
          </Link>
          <Link to="/about" className="transition-colors hover:text-warm-charcoal">
            About
          </Link>
          <Link to="/projects" className="transition-colors hover:text-warm-charcoal">
            Projects
          </Link>
          <Link to="/education" className="transition-colors hover:text-warm-charcoal">
            Education
          </Link>
          <Link to="/contact" className="transition-colors hover:text-warm-charcoal">
            Contact
          </Link>
          <a
            href="https://github.com/usman-383"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-warm-charcoal"
          >
            GitHub
          </a>
          <a
            href="https://linkedin.com/in/usman-khan-x5"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-warm-charcoal"
          >
            LinkedIn
          </a>
          <a
            href="mailto:kha9.usman@gmail.com"
            className="transition-colors hover:text-warm-charcoal"
          >
            Email
          </a>
          <span className="text-warm-charcoal/30" aria-hidden="true">
            |
          </span>
          <span>Peshawar, Pakistan</span>
        </div>
      </div>
    </footer>
  );
}
