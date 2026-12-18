import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { guideVideos } from '@/guides/watch';
import { pageMetadata, siteUrl } from '../../seo';

type WatchPageProps = Readonly<{ params: Promise<{ guide: string }> }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return guideVideos.map(({ guide }) => ({ guide: guide.id }));
}

async function getVideo(params: WatchPageProps['params']) {
  const { guide } = await params;
  const video = guideVideos.find(video => video.guide.id === guide);
  if (!video) {
    notFound();
  }
  return video;
}

export async function generateMetadata({ params }: WatchPageProps): Promise<Metadata> {
  const { guide, path, variant } = await getVideo(params);
  return pageMetadata(path, `Watch: ${guide.title}`, guide.description, variant.poster);
}

export default async function WatchPage({ params }: WatchPageProps) {
  const { guide, variant } = await getVideo(params);

  return (
    <main id="nextra-skip-nav" className="guide-watch">
      <article>
        {variant.uploadDate != null && (
          <JsonLd data={{
            '@type': 'VideoObject',
            'name': guide.title,
            'description': guide.description,
            'thumbnailUrl': new URL(variant.poster, siteUrl).href,
            'contentUrl': new URL(variant.mp4, siteUrl).href,
            'duration': `PT${Math.round(variant.duration)}S`,
            'uploadDate': variant.uploadDate,
          }}
          />
        )}
        <h1>{guide.title}</h1>
        <video
          controls
          playsInline
          preload="metadata"
          poster={variant.poster}
          width={variant.width}
          height={variant.height}
          aria-label={guide.title}
        >
          <source src={variant.mp4} type="video/mp4" />
          <track kind="captions" src={variant.captions ?? variant.chapters} srcLang={variant.language} label="English" />
          <track kind="chapters" src={variant.chapters} srcLang="en" label="Steps" />
        </video>
        <p>{guide.description}</p>
        <p><Link className="guide-video-link" href={`/guides/${guide.id}/`}>Read the step-by-step guide</Link></p>
      </article>
    </main>
  );
}
