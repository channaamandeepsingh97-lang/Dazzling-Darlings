import type { Product, ProductImage } from '@workspace/api-client-react';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Prefix API-relative media URLs with the app base path. */
export const mediaUrl = (u: string) => (u.startsWith('/') && base && !u.startsWith(base + '/') ? `${base}${u}` : u);

export const imagesOf = (p?: Pick<Product, 'images'> | null): ProductImage[] => {
  const seen = new Set<string>();
  return (p?.images ?? []).filter((i) => (seen.has(i.id) ? false : (seen.add(i.id), true)));
};
export const hasPhotos = (p?: Pick<Product, 'images'> | null) => imagesOf(p).length > 0;

/** AI-generated streetwear campaign images (not catalogue photography). */
export const CAMPAIGN = [
  { id: 'campaign-model', asset: 'street-earrings', w: 1200, h: 1500, label: 'Portrait', alt: 'Campaign portrait of a woman in a black outfit wearing statement jewellery', pos: '45% 22%' },
  { id: 'campaign-ear-detail', asset: 'street-chains', w: 900, h: 1200, label: 'Ear', alt: 'Close campaign crop of a statement earring', pos: '52% 25%' },
  { id: 'campaign-wrist-detail', asset: 'street-hands', w: 1000, h: 1000, label: 'Wrist', alt: 'Close campaign crop of a cuff on the wrist', pos: '50% 62%' },
].map((c) => ({ ...c, avif: mediaUrl(`/api/media/${c.asset}.avif`), webp: mediaUrl(`/api/media/${c.asset}.webp`) }));
