import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LockKeyhole, ShieldAlert } from 'lucide-react';
import { Badge, Button, Card, Input } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { OWNER_PROFILE } from '../../data/portfolioData';

interface LocationState {
  from?: string;
}

/**
 * Local convenience login screen for the X-47 academic workspace.
 * Uses sessionStorage only; does not provide server-side security.
 */
export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as LocationState | null) ?? null;
  const redirectTarget =
    state?.from && state.from.startsWith('/workspace') ? state.from : '/workspace';

  const [displayName, setDisplayName] = useState<string>(OWNER_PROFILE.name);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!displayName.trim()) {
      setError('Please enter a display name for this local session.');
      return;
    }

    login(displayName.trim());
    navigate(redirectTarget, { replace: true });
  };

  return (
    <main className="flex min-h-screen flex-col justify-center bg-warm-bg px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-warm-muted transition-colors hover:text-warm-charcoal"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>
          <Badge variant="crimson">{OWNER_PROFILE.brand}</Badge>
        </div>

        <Card surface="white" padding="lg" className="space-y-6">
          <div className="space-y-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-warm-charcoal/12 bg-warm-cream text-warm-crimson">
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-warm-charcoal">
              Academic Workspace
            </h1>
            <p className="text-sm leading-relaxed text-warm-muted">
              Start a local browser session to access your subjects, notes, outlines, and PDF
              library.
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-warm-charcoal/12 bg-warm-cream/70 px-3.5 py-3 text-xs leading-relaxed text-warm-muted">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warm-crimson" aria-hidden="true" />
            <span>
              <strong>Convenience Gate Only:</strong> This is a public frontend using{' '}
              <code>sessionStorage</code>. It does not provide real server-side access control. Do
              not store sensitive or confidential information here.
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Workspace Display Name"
              placeholder="Usman Khan"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              helperText="Stored only in this browser tab's sessionStorage (no password stored)."
              error={error}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Enter Workspace
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
