import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { BookOpen, Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/education', label: 'Education' },
  { to: '/contact', label: 'Contact' },
];

/**
 * Responsive top navigation bar for public X-47 portfolio pages.
 */
export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center rounded-pill px-3.5 py-1.5 text-sm transition-colors duration-200 ${
      isActive
        ? 'bg-warm-charcoal/8 font-medium text-warm-charcoal'
        : 'text-warm-muted hover:bg-warm-charcoal/5 hover:text-warm-charcoal'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-warm-charcoal/12 bg-warm-bg/90 backdrop-blur-md">
      <div className="x47-container flex h-16 items-center justify-between gap-4 sm:h-[72px]">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-sm font-medium tracking-tight text-warm-charcoal"
          onClick={() => setMobileOpen(false)}
        >
          <span
            className="inline-block h-2 w-2 rounded-full bg-warm-crimson"
            aria-hidden="true"
          />
          <span className="font-serif text-lg font-medium tracking-tight">Usman-khan</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to={isAuthenticated ? '/workspace' : '/login'}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-pill bg-warm-charcoal px-4 text-xs font-medium text-warm-white transition-opacity duration-200 hover:opacity-90"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Workspace</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-pill border border-warm-charcoal/15 bg-warm-white/70 text-warm-charcoal transition-colors hover:bg-warm-white md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="border-t border-warm-charcoal/10 bg-warm-bg px-4 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-warm-cream font-medium text-warm-charcoal'
                      : 'text-warm-muted hover:bg-warm-cream/60 hover:text-warm-charcoal'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
