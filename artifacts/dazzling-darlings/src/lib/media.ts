import type { Product, ProductImage } from '@workspace/api-client-react';
import heroGoldEdit from '@/assets/hero-campaign-01-earring.webp';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Prefix API-relative media URLs with the app base path. */
export const mediaUrl = (u: string) => (u.startsWith('/') && base && !u.startsWith(base + '/') ? `${base}${u}` : u);

export const imagesOf = (p?: Pick<Product, 'images'> | null): ProductImage[] => {
  const seen = new Set<string>();
  // The owner asked that the old wrist-and-book photograph no longer appear anywhere on the site.
  return (p?.images ?? []).filter((i) => i.id !== 'owner-wa0063' && (seen.has(i.id) ? false : (seen.add(i.id), true)));
};
export const hasPhotos = (p?: Pick<Product, 'images'> | null) => imagesOf(p).length > 0;

/** AI-generated streetwear campaign images (not catalogue photography). */
export const CAMPAIGN = [
  { id: 'campaign-model', asset: 'hero-campaign-01-earring', w: 1080, h: 1350, label: 'Portrait', alt: 'Model in red leather jacket wearing gold statement earrings, Dazzling Darlings campaign', pos: '50% 32%' },
  { id: 'campaign-ear-detail', asset: 'street-chains', w: 900, h: 1200, label: 'Ear', alt: 'Close campaign crop of a statement earring', pos: '52% 25%' },
  { id: 'campaign-wrist-detail', asset: 'street-hands', w: 1000, h: 1000, label: 'Wrist', alt: 'Close campaign crop of a cuff on the wrist', pos: '50% 62%' },
].map((c, i) => ({ ...c, avif: i === 0 ? undefined : mediaUrl(`/api/media/${c.asset}.avif`), webp: i === 0 ? heroGoldEdit : mediaUrl(`/api/media/${c.asset}.webp`) }));
