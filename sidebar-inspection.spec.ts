import { test, expect } from '@playwright/test';

test('inspect sidebar DOM', async ({ page }) => {
  await page.goto('http://localhost:5173/executive/dashboard');
  await page.waitForTimeout(3000);
  
  // Check for aside element
  const sidebar = page.locator('aside');
  const count = await sidebar.count();
  console.log('Sidebar <aside> count:', count);
  
  // Check for any element with Sidebar in class
  const sidebarByClass = await page.locator('[class*="Sidebar"]').count();
  console.log('Elements with Sidebar in class:', sidebarByClass);
  
  // Get body HTML to see what's rendered
  const bodyHTML = await page.locator('body').innerHTML();
  console.log('Body HTML length:', bodyHTML.length);
  console.log('Body HTML (first 2000 chars):', bodyHTML.substring(0, 2000));
  
  // Take screenshot
  await page.screenshot({ path: 'sidebar-inspection.png', fullPage: true });
  
  // Assert sidebar exists
  expect(count).toBeGreaterThan(0);
});