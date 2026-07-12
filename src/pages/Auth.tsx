import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { ROLE_HOME_ROUTES } from '@/lib/constants';
import type { Role } from '@/types';
import { Button } from '@/components/ui/Button';

// ── Role definitions ───────────────────────────────────────────────────────

interface DemoRole {
  role: Role;
  label: string;
  email: string;
  password: string;
}

const DEMO_PASSWORD = 'demo1234';

const DEMO_ROLES: DemoRole[] = [
  { role: 'operational', label: 'Operational User', email: 'ops@pinnaclebank.in', password: DEMO_PASSWORD },
  { role: 'domain_lead', label: 'Domain Lead', email: 'lead@pinnaclebank.in', password: DEMO_PASSWORD },
  { role: 'auditor', label: 'Auditor', email: 'audit@pinnaclebank.in', password: DEMO_PASSWORD },
  { role: 'executive', label: 'Business Executive', email: 'exec@pinnaclebank.in', password: DEMO_PASSWORD },
  { role: 'admin', label: 'Admin', email: 'admin@pinnaclebank.in', password: DEMO_PASSWORD },
];

// ── Component ──────────────────────────────────────────────────────────────

export function Auth() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>('operational');
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async (role?: Role) => {
    setIsLoading(true);
    const targetRole = role ?? selectedRole;
    await new Promise((resolve) => setTimeout(resolve, 500));
    login(targetRole);
    navigate(ROLE_HOME_ROUTES[targetRole]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSignIn();
  };

  const handleQuickAccess = (demo: DemoRole) => {
    setEmail(demo.email);
    setPassword(demo.password);
    setSelectedRole(demo.role);
  };

  const inputClass =
    'w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-colors focus:border-navy-500 focus:ring-1 focus:ring-navy-500';

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-12">
      <div className="w-full max-w-[440px] rounded-2xl border border-zinc-100 bg-white p-4 shadow-xl shadow-black/5 sm:p-6 lg:p-8">
        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 font-bold text-white shadow-md shadow-navy-900/20">
            P
          </div>
          <div>
            <div className="font-bold leading-tight text-zinc-900">Pinnacle AI</div>
            <div className="text-sm text-zinc-400">Credit Underwriting Platform</div>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-zinc-900">Sign in to your account</h1>
        <p className="mt-1.5 text-sm text-zinc-500">Kaara — Internal Platform</p>

        <form onSubmit={handleFormSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700">Email address</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@pinnaclebank.in"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-700">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className={inputClass + ' pr-10'}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" disabled={isLoading} className="w-full">
            {isLoading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/35 border-t-white" />
                Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </Button>
        </form>

        <div className="mt-10 border-t border-zinc-100 pt-8">
          <div className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-zinc-400">
            Quick access — Demo accounts (Password: {DEMO_PASSWORD})
          </div>
          <div className="grid grid-cols-2 gap-3">
            {DEMO_ROLES.map((demo) => (
              <button
                key={demo.role}
                type="button"
                onClick={() => handleQuickAccess(demo)}
                className="rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-200 hover:text-zinc-900"
              >
                {demo.label}
              </button>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-zinc-400">
            Click a role to auto-fill credentials, then press Sign in.
          </p>
        </div>
      </div>
    </div>
  );
}
