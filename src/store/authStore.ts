import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Role, User } from '@/types';
import { MOCK_USERS } from '@/lib/constants';

// --------------------------------------------
// MOCK USERS — prototype only, no real auth
// --------------------------------------------
const MOCK_USER_PROFILES: Record<string, User> = {
  [MOCK_USERS.OPERATIONAL_1]: {
    id: MOCK_USERS.OPERATIONAL_1,
    name: 'Priya Sharma',
    email: 'priya.sharma@pinnaclebank.in',
    role: 'operational',
    department: 'Retail Credit',
  },
  [MOCK_USERS.OPERATIONAL_2]: {
    id: MOCK_USERS.OPERATIONAL_2,
    name: 'Arjun Mehta',
    email: 'arjun.mehta@pinnaclebank.in',
    role: 'operational',
    department: 'SME Credit',
  },
  [MOCK_USERS.DOMAIN_LEAD_1]: {
    id: MOCK_USERS.DOMAIN_LEAD_1,
    name: 'Kavitha Nair',
    email: 'kavitha.nair@pinnaclebank.in',
    role: 'domain_lead',
    department: 'Credit Risk',
    domain: 'Retail & SME',
  },
  [MOCK_USERS.AUDITOR_1]: {
    id: MOCK_USERS.AUDITOR_1,
    name: 'Rajesh Iyer',
    email: 'rajesh.iyer@pinnaclebank.in',
    role: 'auditor',
    department: 'Internal Audit',
  },
  [MOCK_USERS.EXECUTIVE_1]: {
    id: MOCK_USERS.EXECUTIVE_1,
    name: 'Sunita Patel',
    email: 'sunita.patel@pinnaclebank.in',
    role: 'executive',
    department: 'Business Executive Leadership',
  },
  [MOCK_USERS.ADMIN_1]: {
    id: MOCK_USERS.ADMIN_1,
    name: 'Vikram Singh',
    email: 'vikram.singh@pinnaclebank.in',
    role: 'admin',
    department: 'Platform Operations',
  },
};

// Map role to default user
const ROLE_DEFAULT_USER: Record<Role, string> = {
  operational: MOCK_USERS.OPERATIONAL_1,
  domain_lead: MOCK_USERS.DOMAIN_LEAD_1,
  auditor: MOCK_USERS.AUDITOR_1,
  executive: MOCK_USERS.EXECUTIVE_1,
  admin: MOCK_USERS.ADMIN_1,
};

// --------------------------------------------
// STORE INTERFACE
// --------------------------------------------
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  // Actions
  login: (role: Role) => void;
  logout: () => void;
  switchRole: (role: Role) => void;
}

// --------------------------------------------
// STORE
// --------------------------------------------
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: (role: Role) => {
        const userId = ROLE_DEFAULT_USER[role];
        const user = MOCK_USER_PROFILES[userId];
        set({ user, isAuthenticated: true });
      },

      logout: () => {
        set({ user: null, isAuthenticated: false });
      },

      switchRole: (role: Role) => {
        const userId = ROLE_DEFAULT_USER[role];
        const user = MOCK_USER_PROFILES[userId];
        set({ user, isAuthenticated: true });
      },
    }),
    {
      name: 'pinnacle-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// --------------------------------------------
// SELECTORS
// --------------------------------------------
export const selectUser = (state: AuthState) => state.user;
export const selectRole = (state: AuthState) => state.user?.role ?? null;
export const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;

// Export mock profiles for use in other parts of the app
export { MOCK_USER_PROFILES };