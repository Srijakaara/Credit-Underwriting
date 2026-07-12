import type { User } from '@/types';

export const MOCK_USERS_DATA: User[] = [
  {
    id: 'usr_op_001',
    name: 'Priya Sharma',
    email: 'priya.sharma@pinnaclebank.in',
    role: 'operational',
    department: 'Retail Credit',
  },
  {
    id: 'usr_op_002',
    name: 'Arjun Mehta',
    email: 'arjun.mehta@pinnaclebank.in',
    role: 'operational',
    department: 'SME Credit',
  },
  {
    id: 'usr_dl_001',
    name: 'Kavitha Nair',
    email: 'kavitha.nair@pinnaclebank.in',
    role: 'domain_lead',
    department: 'Credit Risk',
    domain: 'Retail & SME',
  },
  {
    id: 'usr_aud_001',
    name: 'Rajesh Iyer',
    email: 'rajesh.iyer@pinnaclebank.in',
    role: 'auditor',
    department: 'Internal Audit',
  },
  {
    id: 'usr_exec_001',
    name: 'Sunita Patel',
    email: 'sunita.patel@pinnaclebank.in',
    role: 'executive',
    department: 'Business Executive Leadership',
  },
  {
    id: 'usr_adm_001',
    name: 'Vikram Singh',
    email: 'vikram.singh@pinnaclebank.in',
    role: 'admin',
    department: 'Platform Operations',
  },
];

export function getUserById(id: string): User | undefined {
  return MOCK_USERS_DATA.find((u) => u.id === id);
}