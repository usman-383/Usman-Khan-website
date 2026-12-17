import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getWorkspaceSession } from '../../services/authService';

/**
 * Redirects unauthenticated or expired workspace sessions to /login.
 * Note: Client-side convenience routing only; not server-side access control.
 */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const validSession = isAuthenticated && getWorkspaceSession() !== null;

  if (!validSession) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
