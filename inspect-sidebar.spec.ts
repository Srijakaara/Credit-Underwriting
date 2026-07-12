import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.getByRole('button', { name: 'Sign In →' }).click();
  await page.locator('div').nth(1).click();
  await page.locator('div').nth(1).dblclick();
  await page.getByRole('button', { name: 'Priya' }).click();
  await page.getByRole('button', { name: 'Executive' }).click();
  await page.goto('http://localhost:5173/executive/dashboard');
});