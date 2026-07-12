import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('http://localhost:5185/auth', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.screenshot({ path: '/tmp/auth.png' });
// click first demo role card to log in and land on a dashboard
await page.click('text=Operational User');
await page.waitForTimeout(1200);
await page.screenshot({ path: '/tmp/dash.png', fullPage: true });
await browser.close();
console.log('done');
