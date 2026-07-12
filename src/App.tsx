import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { RoleShell } from '@/components/layout/RoleShell';

// Public pages
import { Landing } from '@/pages/Landing';
import { Auth } from '@/pages/Auth';
import { RoleDashboard } from '@/pages/RoleDashboard';

// Operational User pages
import { OperationalDashboard } from '@/pages/operational/OperationalDashboard';
import { OperationalQueue } from '@/pages/operational/OperationalQueue';
import { OperationalWorkbench } from '@/pages/operational/OperationalWorkbench';

// Domain Lead pages
import { EscalatedQueue } from '@/pages/domainlead/EscalatedQueue';
import { DomainLeadWorkbench } from '@/pages/domainlead/DomainLeadWorkbench';
import { DomainLeadReplay } from '@/pages/domainlead/Replay';

// Auditor pages
import { AuditorConsole } from '@/pages/auditor/AuditorConsole';
import { AuditorReplay } from '@/pages/auditor/AuditorReplay';

// Executive pages
import { ExecutiveDashboard } from '@/pages/executive/ExecutiveDashboard';

// Admin pages
import { AdminConsole } from '@/pages/admin/AdminConsole';

// ────────────────────────────────────────────────────────────────────────────
// PROTECTED LAYOUT — RoleShell contains Sidebar + Header + Outlet internally
// ────────────────────────────────────────────────────────────────────────────
function ProtectedLayout() {
  // RoleShell handles auth check, renders Sidebar + Header + <Outlet />
  return <RoleShell />;
}

// ────────────────────────────────────────────────────────────────────────────
// APP — root router
// ────────────────────────────────────────────────────────────────────────────
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes — no layout */}
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<Auth />} />

        {/* Protected routes — all wrapped in ProtectedLayout (Sidebar + Header) */}
        <Route element={<ProtectedLayout />}>
          {/* Role Dashboard */}
          <Route path="/dashboard" element={<RoleDashboard />} />

          {/* Operational User routes */}
          <Route path="/operational/dashboard" element={<OperationalDashboard />} />
          <Route path="/operational/queue" element={<OperationalQueue />} />
          <Route path="/operational/workbench" element={<OperationalWorkbench />} />
          <Route path="/operational/workbench/:caseId" element={<OperationalWorkbench />} />

          {/* Domain Lead routes */}
          <Route path="/domainlead/queue" element={<EscalatedQueue />} />
          <Route path="/domainlead/workbench" element={<DomainLeadWorkbench />} />
          <Route path="/domainlead/workbench/:caseId" element={<DomainLeadWorkbench />} />
          <Route path="/domainlead/replay" element={<DomainLeadReplay />} />
          <Route path="/domainlead/replay/:caseId" element={<DomainLeadReplay />} />

          {/* Auditor routes */}
          <Route path="/auditor/console" element={<AuditorConsole />} />
          <Route path="/auditor/replay" element={<AuditorReplay />} />
          <Route path="/auditor/replay/:caseId" element={<AuditorReplay />} />

          {/* Executive routes */}
          <Route path="/executive/dashboard" element={<ExecutiveDashboard />} />

          {/* Admin routes */}
          <Route path="/admin/console" element={<AdminConsole />} />
        </Route>

        {/* Catch-all — redirect to landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;