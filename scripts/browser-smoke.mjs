import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const channel = process.env.BROWSER_CHANNEL;
const browser = await chromium.launch(channel ? { channel } : {});
const base = (process.env.APP_URL ?? 'http://127.0.0.1:8085').replace(/\/$/, '');

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  assert.equal((await page.goto(base + '/')).status(), 200);
  if (process.env.STATIC_SITE !== '1') assert.equal((await page.request.get(base + '/health')).status(), 200);
  await page.getByRole('heading', { level: 1, name: /developer portfolio/i }).waitFor();
  await page.getByRole('link', { name: 'Explore the projects' }).click();
  assert.equal(new URL(page.url()).hash, '#projects');
  const articles = page.locator('.project:visible');
  assert.equal(await articles.count(), 5);
  const filters = page.getByRole('group', { name: 'Filter projects' });
  await filters.getByRole('button', { name: 'Search', exact: true }).click();
  assert.equal(await articles.count(), 1);
  await page.getByRole('heading', { name: 'Relevance Lab' }).waitFor();
  await page.getByRole('status').getByText('1 project shown').waitFor();
  await filters.getByRole('button', { name: 'Workflows' }).click();
  assert.equal(await articles.count(), 2);
  await filters.getByRole('button', { name: 'Tooling' }).click();
  assert.equal(await articles.count(), 2);
  await filters.getByRole('button', { name: 'All', exact: true }).click();
  assert.equal(await articles.count(), 5);
  const prompt = page.locator('#docker-ai-app-starter summary');
  await prompt.click();
  await page.getByText('The mock returns the first 24 words', { exact: false }).waitFor();
  await prompt.click();
  const supply = page.locator('#b2b-procurement-rfq-engine');
  const repo = 'https://github.com/saikr72/b2b-procurement-rfq-engine';
  assert.equal(await supply.getByRole('link', { name: /View on GitHub/ }).getAttribute('href'), repo);
  assert.equal(await supply.getByRole('link', { name: /Release notes/ }).getAttribute('href'), repo + '/releases/tag/v0.2.0');
  await page.goto(base + '/#b2b-procurement-rfq-engine');
  await supply.locator('details[open]').waitFor();
  assert.equal(await supply.getByRole('img').count(), 3);
  for (const image of await page.locator('.project img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(element => (element instanceof HTMLImageElement ? element.decode() : Promise.reject()));
  }
  assert.equal(await page.getByRole('link', { name: 'GitHub profile' }).getAttribute('href'), 'https://github.com/saikr72');
  if (process.env.FEATURE_CAPTURE) await supply.screenshot({ path: process.env.FEATURE_CAPTURE });
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  await supply.locator('summary').click();
  await page.setViewportSize({ width: 1440, height: 960 });
  if (process.env.SCREENSHOT_PATH) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: process.env.SCREENSHOT_PATH, fullPage: true });
  }
  await page.goto(base + '/#laravel-audit-queue-monitor');
  await page.locator('#laravel-audit-queue-monitor details[open]').waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.deepEqual(errors, []);
  const noJs = await browser.newPage({ javaScriptEnabled: false });
  await noJs.goto(base + '/');
  assert.equal(await noJs.locator('.project:visible').count(), 5);
  assert.equal(await noJs.getByRole('group', { name: 'Filter projects' }).count(), 0);
  await noJs.locator('#b2b-procurement-rfq-engine summary').click();
  await noJs.getByText(/All 17 tests passed/).waitFor();
  console.log('Browser smoke passed: screenshots, filters, case studies, deep links, GitHub links, mobile and no-JavaScript content.');
} finally {
  await browser.close();
}
