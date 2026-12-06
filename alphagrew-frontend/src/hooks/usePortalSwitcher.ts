import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { getPortalDashboardPath, type UserRole } from '@/types/auth.types';

/**
 * Shared portal-switching hook that updates the active role and navigates
 * directly to the target portal's main dashboard route via React Router.
 */
export const usePortalSwitcher = () => {
  const { activeRole, switchRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const switchPortal = useCallback(
    (role: UserRole) => {
      switchRole(role);
      const targetPath = getPortalDashboardPath(role);
      if (location.pathname !== targetPath) {
        navigate(targetPath);
      }
    },
    [switchRole, navigate, location.pathname]
  );

  return { activeRole, switchPortal };
};

