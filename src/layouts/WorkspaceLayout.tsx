import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  Compass,
  FileText,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookPen,
  Settings,
  User,
  X,
} from 'lucide-react';
import { Badge, Button } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';

const WORKSPACE_NAV = [
  { to: '/workspace', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/workspace/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/workspace/outlines', label: 'Course Outlines', icon: FileText },
  { to: '/workspace/library', label: 'PDF Library', icon: FolderOpen },
  { to: '/workspace/notes', label: 'Lecture Notes', icon: NotebookPen },
  { to: '/workspace/assignments', label: 'Assignments', icon: CheckSquare },
  { to: '/workspace/resources', label: 'Learning Resources', icon: Compass },
  { to: '/workspace/settings', label: 'Settings', icon: Settings },
];

/**
 * Full academic workspace layout with responsive sidebar, top header,
 * user profile card, and logout action.
 */
export function WorkspaceLayout() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors duration-200 ${
      isActive
        ? 'bg-warm-charcoal font-medium text-warm-white'
        : 'text-warm-muted hover:bg-warm-cream/80 hover:text-warm-charcoal'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pt-1">
          <Link to="/workspace" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
            <span className="h-2 w-2 rounded-full bg-warm-crimson" aria-hidden="true" />
            <span className="font-serif text-lg font-medium text-warm-charcoal">Usman-khan</span>
            <Badge variant="cream">Workspace</Badge>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-warm-muted hover:bg-warm-cream lg:hidden"
            aria-label="Close workspace navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Workspace navigation" className="space-y-1">
          {WORKSPACE_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Profile & Logout */}
      <div className="space-y-3 border-t border-warm-charcoal/12 pt-4">
        <div className="flex items-center gap-3 rounded-xl border border-warm-charcoal/10 bg-warm-bg px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-warm-cream text-warm-crimson">
            <User className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-warm-charcoal">
              {session?.displayName ?? 'Usman Khan'}
            </p>
            <p className="truncate text-[11px] text-warm-muted">Local Browser Session</p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Link to="/" onClick={() => setMobileOpen(false)}>
            <Button
              size="sm"
              variant="ghost"
              className="w-full justify-start"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
            >
              Public Portfolio
            </Button>
          </Link>
          <Button
            size="sm"
            variant="outline"
            className="w-full justify-start"
            leftIcon={<LogOut className="h-3.5 w-3.5" />}
            onClick={handleLogout}
          >
            Logout
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-warm-bg text-warm-charcoal antialiased">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-warm-charcoal/12 bg-warm-white/60 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-warm-charcoal/35 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-y-auto border-r border-warm-charcoal/15 bg-warm-bg shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-warm-charcoal/12 bg-warm-bg/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open workspace navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-pill border border-warm-charcoal/15 bg-warm-white text-warm-charcoal lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium uppercase tracking-wider text-warm-muted">
              Academic Workspace
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link to="/" className="hidden sm:inline-flex">
              <Button size="sm" variant="ghost" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
                Portfolio
              </Button>
            </Link>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<LogOut className="h-3.5 w-3.5" />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
