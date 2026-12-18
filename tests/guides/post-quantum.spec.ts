import { expect, test } from '@playwright/test';

const guide = '/guides/post-quantum-ssh/';
const jsonLd = 'script[type="application/ld+json"]';

for (const width of [390, 1200]) {
  test(`SSH information works without JavaScript at ${width}px`, async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width, height: 900 } });
    await page.goto('/');

    await expect(page.getByText('Post-Quantum SSH is here.')).toBeVisible();
    expect((await page.locator(jsonLd).allTextContents()).map(text => JSON.parse(text) as unknown)).toContainEqual(expect.objectContaining({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      'url': await page.locator('link[rel="canonical"]').getAttribute('href'),
      'description': await page.locator('meta[name="description"]').getAttribute('content'),
      'name': 'ConnectBot',
    }));

    await page.getByRole('link', { name: /Learn how it works/ }).click();

    await expect(page).toHaveURL(guide);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://connectbot.org${guide}`);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Post-Quantum SSH/);
    expect((await page.locator(jsonLd).allTextContents()).map(text => JSON.parse(text) as unknown)).toContainEqual(expect.objectContaining({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      'url': await page.locator('link[rel="canonical"]').getAttribute('href'),
      'description': await page.locator('meta[name="description"]').getAttribute('content'),
      'headline': await page.getByRole('heading', { level: 1 }).innerText(),
    }));
    await expect(page.getByRole('table')).toContainText('ssh-mldsa44-ed25519');
    await expect(page.getByRole('table')).toContainText('ssh-mldsa87-p384');
    await expect(page.getByText(/OpenSSH has not yet released support/)).toBeVisible();
    await expect(page.getByRole('table')).toContainText('mlkem768x25519-sha256');
    await expect(page.getByRole('table')).toContainText('sntrup761x25519-sha512');
    await expect(page.getByText('sntrup761x25519-sha512@openssh.com', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await page.getByRole('link', { name: /choosing SSH keys and biometric protection/ }).click();

    const key = page.getByRole('row').filter({ hasText: 'ssh-mldsa87-p384' });

    await expect(key).toContainText('ML-DSA-87/P-384');
    await expect(key).toContainText('OpenSSH has not yet released support');
    await expect(key).toContainText('software key');

    await page.close();
  });
}

test('the guide is discoverable through site search', async ({ page }) => {
  await page.goto('/guides/');

  await expect(page.locator(jsonLd)).toHaveCount(0);

  const urls = await page.evaluate(async () => {
    const path = '/_pagefind/pagefind.js';
    type Result = { data: () => Promise<{ url: string }> };
    const index = await import(path) as { search: (query: string) => Promise<{ results: Result[] }> };
    return Promise.all(['sntrup761x25519-sha512', 'ssh-mldsa87-p384'].map(async (query) => {
      const { results } = await index.search(query);
      return Promise.all(results.map(async result => (await result.data()).url));
    }));
  });

  // Nextra strips the .html extension from Pagefind results before routing.
  for (const matches of urls) {
    expect(matches.map(url => url.replace(/\.html$/, '/'))).toContain(guide);
  }
});
