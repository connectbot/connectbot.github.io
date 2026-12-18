import type { Metadata } from 'next';

export const siteUrl = 'https://connectbot.org';

export function pageMetadata(path: string, title: string, description: string, poster?: string): Metadata {
  const images = [{ url: new URL(poster ?? '/logo.png', siteUrl), alt: poster != null ? title : 'ConnectBot logo' }];
  return {
    title: title.includes('ConnectBot') ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: 'ConnectBot', type: poster != null ? 'video.other' : 'website', images },
    twitter: { card: 'summary', title, description, images },
  };
}
