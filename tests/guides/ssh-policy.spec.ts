import { expect, test } from '@playwright/test';

const guide = '/guides/ssh-cryptographic-policy/';

test('the router exception is readable without JavaScript on mobile', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await page.goto('/guides/');
  await page.getByRole('link', { name: 'How do I change the SSH cryptographic policy?' }).click();

  await expect(page).toHaveURL(guide);
  await expect(page).toHaveTitle(/No matching KEX algorithm/);
  await expect(page.getByRole('heading', { name: /How do I fix .No matching KEX algorithm/ })).toBeVisible();
  await expect(page.locator('pre').filter({ hasText: 'No matching KEX algorithm. Client:' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Choose a global policy' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Override the policy for one host' })).toBeVisible();
  await expect(page.locator('code').filter({ hasText: '+diffie-hellman-group14-sha1' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

  await page.close();
});

test('searching the SSH error finds the policy guide', async ({ page }) => {
  await page.goto('/guides/');
  const urls = await page.evaluate(async () => {
    const path = '/_pagefind/pagefind.js';
    type Result = { data: () => Promise<{ url: string }> };
    const index = await import(path) as { search: (query: string) => Promise<{ results: Result[] }> };
    const { results } = await index.search('No matching KEX algorithm');
    return Promise.all(results.map(async result => (await result.data()).url));
  });

  expect(urls.map(url => url.replace(/\.html$/, '/'))).toContain(guide);
});
