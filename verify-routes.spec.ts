import { test, expect, Page } from '@playwright/test';

const BASE_URL = 'http://localhost:5174';

// Routes to verify
const ROUTES = [
  // Public routes
  { path: '/', name: 'Landing', requiresAuth: false },
  { path: '/auth', name: 'Auth', requiresAuth: false },
  
  // Operational routes
  { path: '/operational/dashboard', name: 'Operational Dashboard', requiresAuth: true, role: 'operational' },
  { path: '/operational/queue', name: 'Operational Queue', requiresAuth: true, role: 'operational' },
  { path: '/operational/workbench', name: 'Operational Workbench', requiresAuth: true, role: 'operational' },
  
  // Domain Lead routes
  { path: '/domainlead/queue', name: 'Domain Lead Queue', requiresAuth: true, role: 'domain_lead' },
  { path: '/domainlead/workbench', name: 'Domain Lead Workbench', requiresAuth: true, role: 'domain_lead' },
  { path: '/domainlead/replay', name: 'Domain Lead Replay', requiresAuth: true, role: 'domain_lead' },
  
  // Auditor routes
  { path: '/auditor/console', name: 'Auditor Console', requiresAuth: true, role: 'auditor' },
  { path: '/auditor/replay', name: 'Auditor Replay', requiresAuth: true, role: 'auditor' },
  
  // Executive routes
  { path: '/executive/dashboard', name: 'Executive Dashboard', requiresAuth: true, role: 'executive' },
  
  // Admin routes
  { path: '/admin/console', name: 'Admin Console', requiresAuth: true, role: 'admin' },
];

// Helper to set auth state
async function setAuthState(page: Page, role: string) {
  await page.evaluate((r) => {
    const mockUsers: Record<string, any> = {
      operational: {
        id: 'usr_op_001',
        name: 'Priya Sharma',
        email: 'priya.sharma@pinnaclebank.in',
        role: 'operational',
        department: 'Retail Credit',
      },
      domain_lead: {
        id: 'usr_dl_001',
        name: 'Kavitha Nair',
        email: 'kavitha.nair@pinnaclebank.in',
        role: 'domain_lead',
        department: 'Credit Risk',
        domain: 'Retail & SME',
      },
      auditor: {
        id: 'usr_aud_001',
        name: 'Rajesh Iyer',
        email: 'rajesh.iyer@pinnaclebank.in',
        role: 'auditor',
        department: 'Internal Audit',
      },
      executive: {
        id: 'usr_exec_001',
        name: 'Sunita Patel',
        email: 'sunita.patel@pinnaclebank.in',
        role: 'executive',
        department: 'Executive Leadership',
      },
      admin: {
        id: 'usr_adm_001',
        name: 'Vikram Singh',
        email: 'vikram.singh@pinnaclebank.in',
        role: 'admin',
        department: 'Platform Operations',
      },
    };
    
    const user = mockUsers[r as keyof typeof mockUsers];
    if (user) {
      localStorage.setItem('pinnacle-auth', JSON.stringify({
        state: {
          user,
          isAuthenticated: true,
        },
        version: 0,
      }));
    }
  }, role);
  
  // Reload to apply auth state
  await page.reload();
  await page.waitForLoadState('networkidle');
}

// Helper to check if page is blank
async function isPageBlank(page: Page): Promise<boolean> {
  const bodyContent = await page.locator('body').innerHTML();
  // Check if body is empty or only contains whitespace/script tags
  const hasVisibleContent = await page.locator('body *:visible').count() > 0;
  const bodyText = await page.locator('body').innerText();
  return !hasVisibleContent || bodyText.trim().length === 0;
}

// Helper to verify sidebar exists
async function verifySidebar(page: Page): Promise<{ exists: boolean; width: number }> {
  const sidebar = page.locator('aside').first();
  const exists = await sidebar.isVisible().catch(() => false);
  const width = exists ? await sidebar.evaluate(el => (el as HTMLElement).offsetWidth) : 0;
  return { exists, width };
}

// Helper to verify header exists
async function verifyHeader(page: Page): Promise<boolean> {
  const header = page.locator('header').first();
  return await header.isVisible().catch(() => false);
}

// Helper to verify main content exists
async function verifyMainContent(page: Page): Promise<boolean> {
  const main = page.locator('main').first();
  const hasContent = await main.locator('*').count() > 0;
  return hasContent;
}

// Helper to check for console errors
async function getConsoleErrors(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  page.on('pageerror', error => {
    errors.push(error.message);
  });
  return errors;
}

test.describe('Pinnacle UI Route Verification', () => {
  let consoleErrors: string[] = [];
  
  test.beforeEach(async ({ page }) => {
    consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', error => {
      consoleErrors.push(error.message);
    });
  });

  for (const route of ROUTES) {
    test(`${route.name} (${route.path})`, async ({ page }) => {
      // Navigate to route
      await page.goto(`${BASE_URL}${route.path}`);
      await page.waitForLoadState('networkidle');
      
      // If requires auth, set auth state and reload
      if (route.requiresAuth && route.role) {
        await setAuthState(page, route.role);
      }
      
      // Wait for rendering
      await page.waitForTimeout(1000);
      
      // Check if page is blank
      const blank = await isPageBlank(page);
      expect(blank, `Page ${route.path} should not be blank`).toBe(false);
      
      // For protected routes, verify layout components
      if (route.requiresAuth) {
        // Verify sidebar
        const sidebar = await verifySidebar(page);
        expect(sidebar.exists, `Sidebar should exist on ${route.path}`).toBe(true);
        expect(sidebar.width, `Sidebar should be 280px on ${route.path}`).toBe(280);
        
        // Verify header
        const header = await verifyHeader(page);
        expect(header, `Header should exist on ${route.path}`).toBe(true);
        
        // Verify main content
        const content = await verifyMainContent(page);
        expect(content, `Main content should exist on ${route.path}`).toBe(true);
      }
      
      // Check for console errors
      expect(consoleErrors, `No console errors on ${route.path}`).toHaveLength(0);
      
      // Take screenshot for verification
      await page.screenshot({ 
        path: `test-results/${route.name.replace(/\s+/g, '-').toLowerCase()}.png`,
        fullPage: true 
      });
    });
  }
});