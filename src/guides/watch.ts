import type { GuideVariant } from './types';
import captures from '../../public/guides/index.json';
import guides from './en.json';

export const guideVariants = captures.variants as GuideVariant[];

// Use the same English light recording that the guide renders before hydration.
export const guideVideos = guides.flatMap((guide) => {
  const variant = guideVariants
    .filter(variant => variant.guide === guide.id && variant.language === 'en' && variant.theme === 'light')
    .sort((a, b) => b.apiLevel - a.apiLevel)[0];

  return variant ? [{ guide, variant, path: `/watch/${encodeURIComponent(guide.id)}/` }] : [];
});
