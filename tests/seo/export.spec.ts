import type { GuideVariant } from '../../src/guides/types';
import { existsSync, globSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const origin = 'https://connectbot.org';
const read = (path: string) => readFileSync(`out/${path}`, 'utf8');

test.use({ javaScriptEnabled: false });

test('crawlable static export', async ({ page }) => {
  const fragments = new Set<string>();
  const targets = new Set<string>();
  const paths = globSync('**/index.html', { cwd: 'out' })
    .map(file => `/${file.slice(0, -'index.html'.length)}`)
    .filter(path => !['/404/', '/_not-found/'].includes(path));
  const robots = read('robots.txt');
  const index = read('sitemap.xml');

  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);

  for (const file of ['sitemap-0.xml', 'video-sitemap.xml']) {
    expect(index).toContain(`<loc>${origin}/${file}</loc>`);
  }
  const sitemap = async (file: string) => page.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    return Array.from(doc.querySelectorAll('url'), node => ({
      url: node.querySelector('loc')?.textContent,
      poster: node.getElementsByTagName('video:thumbnail_loc')[0]?.textContent,
      mp4: node.getElementsByTagName('video:content_loc')[0]?.textContent,
    }));
  }, read(file));

  expect((await sitemap('sitemap-0.xml')).map(entry => entry.url).sort()).toEqual(paths.map(path => origin + path).sort());

  const videos = await sitemap('video-sitemap.xml');

  const { variants } = JSON.parse(read('guides/index.json')) as { variants: GuideVariant[] };

  expect(videos.map(video => video.url).sort()).toEqual(paths.filter(path => path.startsWith('/watch/')).map(path => origin + path).sort());

  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of paths) {
    await test.step(path, async () => {
      await page.goto(path, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', origin + path);
      await expect(page.locator('meta[name=robots][content*="noindex"]')).toHaveCount(0);
      await expect(page.locator('meta[name=viewport]')).toHaveCount(1);

      const meta = async (key: string) => (await page.locator(`meta[name="${key}"],meta[property="${key}"]`).getAttribute('content')) ?? '';
      const title = await page.title();
      const description = await meta('description');

      expect(title.trim()).not.toBe('');
      expect(description.trim()).not.toBe('');
      expect(titles.has(title)).toBe(false);
      expect(descriptions.has(description)).toBe(false);

      titles.add(title);
      descriptions.add(description);

      expect(await meta('og:url')).toBe(origin + path);
      expect(await meta('og:type')).toBeTruthy();
      expect(await meta('twitter:card')).toBeTruthy();

      const image = await meta('og:image');

      expect(image).toMatch(/^https:\/\/connectbot\.org\//);
      expect(await meta('twitter:image')).toBe(image);

      for (const prefix of ['og', 'twitter']) {
        expect(await meta(`${prefix}:title`)).toBeTruthy();
        expect(await meta(`${prefix}:description`)).toBe(description);
      }
      const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
      for (const id of ids) {
        targets.add(`${path}#${id}`);
      }
      const links = await page.locator('a[href],img[src],source[src],track[src]').evaluateAll(nodes =>
        nodes.map(node => node.getAttribute('href') ?? node.getAttribute('src') ?? ''));
      const internal = Array.from(new Set([...links, image]), link => new URL(link, origin + path)).filter(url => url.origin === origin);
      for (const url of internal.filter(url => url.hash.length > 0)) {
        // GuideDemo resolves watch links by seeking to the corresponding step.
        fragments.add(url.pathname + decodeURIComponent(url.hash).replace(/^#watch-/, '#step-'));
      }
      for (const url of internal) {
        expect(paths.includes(url.pathname) || existsSync(`out${decodeURIComponent(url.pathname)}`), url.href).toBe(true);
      }
      const data = (await page.locator('script[type="application/ld+json"]').allTextContents())
        .map(text => JSON.parse(text) as Record<string, unknown>);
      for (const item of data) {
        expect(item['@context']).toBe('https://schema.org');
        expect(item['@type']).toBeTruthy();
      }
      for (const parent of ['guides', 'keyboards'].filter(parent => path.startsWith(`/${parent}/`) && path !== `/${parent}/`)) {
        expect(data).toContainEqual(expect.objectContaining({
          '@type': 'BreadcrumbList',
          'itemListElement': [
            expect.objectContaining({ position: 1, item: `${origin}/${parent}/` }),
            expect.objectContaining({ position: 2, name: await meta('og:title') }),
          ],
        }));
      }
      for (const video of videos.filter(video => video.url === origin + path)) {
        const src = await page.locator('video source').getAttribute('src');

        expect(video.mp4).toBe(origin + src);
        expect(video.poster).toBe(image);

        const variant = variants.find(item => item.mp4 === src);

        expect(variant).toBeDefined();

        const objects = data.filter(item => item['@type'] === 'VideoObject');

        expect(objects).toEqual(variant?.uploadDate == null
          ? []
          : [expect.objectContaining({
              '@type': 'VideoObject',
              'uploadDate': variant.uploadDate,
              'thumbnailUrl': image,
              'contentUrl': video.mp4,
              description,
            })]);
      }
    });
  }

  expect([...fragments].filter(fragment => !targets.has(fragment))).toEqual([]);

  await page.goto('/404.html');

  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
});
