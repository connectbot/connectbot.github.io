import Link from 'next/link';
import guides from '@/guides/en.json';
import { guideVariants, guideVideos } from '@/guides/watch';
import { GuideDemo } from './GuideDemo';

export function GuideContent({ id }: { id: string }) {
  const guide = guides.find(guide => guide.id === id);
  if (!guide) {
    throw new Error(`Unknown guide: ${id}`);
  }
  const video = guideVideos.find(video => video.guide.id === id);

  return (
    <>
      <p>{guide.description}</p>
      {video && <p><Link className="guide-video-link" href={video.path}>Watch the video</Link></p>}
      <GuideDemo guide={guide} initialVariants={guideVariants.filter(variant => variant.guide === id)} />
    </>
  );
}
