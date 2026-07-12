import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, selectUser } from '@/store/authStore';
import { ROLE_HOME_ROUTES } from '@/lib/constants';

// --------------------------------------------
// ROLE DASHBOARD — routes user to role-appropriate home
// --------------------------------------------
export function RoleDashboard() {
  const user = useAuthStore(selectUser);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate(ROLE_HOME_ROUTES[user.role], { replace: true });
    }
  }, [user, navigate]);

  // Show loading while redirecting
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface)]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-[var(--ink-muted)]">Loading your workspace...</p>
      </div>
    </div>
  );
}