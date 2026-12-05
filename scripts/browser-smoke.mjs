import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const channel = process.env.BROWSER_CHANNEL;
const browser = await chromium.launch(channel ? { channel } : {});
const base = process.env.APP_URL ?? 'http://127.0.0.1:8085';

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  assert.equal((await page.goto(base)).status(), 200);
  assert.equal((await page.request.get(base + '/health')).status(), 200);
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
  await page.getByText('Read case study', { exact: false }).first().click();
  await page.getByText('The mock returns the first 24 words', { exact: false }).waitFor();
  await page.getByText('Read case study', { exact: false }).first().click();
  for (const image of await page.locator('.project img').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(element => (element instanceof HTMLImageElement ? element.decode() : Promise.reject()));
  }
  assert.equal(await page.getByRole('link', { name: 'GitHub profile' }).getAttribute('href'), 'https://github.com/saikr72');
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
  await noJs.goto(base);
  assert.equal(await noJs.locator('.project:visible').count(), 5);
  assert.equal(await noJs.getByRole('group', { name: 'Filter projects' }).count(), 0);
  console.log('Browser smoke passed: all five images, filters, case studies, deep link, GitHub link, mobile and no-JavaScript content.');
} finally {
  await browser.close();
}
