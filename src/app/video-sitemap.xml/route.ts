import { SitemapBuilder } from 'next-sitemap';
import { guideVideos } from '@/guides/watch';

export const dynamic = 'force-static';

const siteUrl = 'https://connectbot.org';

export function GET() {
  const entries = guideVideos.map(({ guide, variant, path }) => ({
    loc: new URL(path, siteUrl).href,
    videos: [{
      title: guide.title,
      description: guide.description,
      thumbnailLoc: new URL(variant.poster, siteUrl),
      contentLoc: new URL(variant.mp4, siteUrl),
      duration: Math.round(variant.duration),
    }],
  }));

  return new Response(new SitemapBuilder().buildSitemapXml(entries), {
    headers: { 'Content-Type': 'text/xml' },
  });
}
