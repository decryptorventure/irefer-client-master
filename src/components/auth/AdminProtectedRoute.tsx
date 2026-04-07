import { type ReactNode, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';
import { getCurrentUser } from '@/services/auth-service';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

interface AdminProtectedRouteProps {
  children: ReactNode;
}

/**
 * AdminProtectedRoute — wraps all /admin/* routes.
 * Requires authenticated user with role = 'ta_admin'.
 *
 * In mock mode: auto-hydrates a mock admin session.
 * In real mode: redirects non-admin users to /.
 */
export function AdminProtectedRoute({ children }: AdminProtectedRouteProps) {
  const { isAuthenticated, user, setSession } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    if (USE_MOCK && !isAuthenticated) {
      getCurrentUser().then((u) => {
        setSession({ ...u, role: 'ta_admin' }, 'mock-admin-token');
      });
    }
  }, [isAuthenticated, setSession]);

  // In real mode: must be authenticated
  if (!USE_MOCK && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // In real mode: must be ta_admin
  if (!USE_MOCK && user && user.role !== 'ta_admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
