import type { Product, ProductImage } from '@workspace/api-client-react';
import { canonicalProductHandle } from '@/lib/product-aliases';
import { useGetCatalogue } from '@workspace/api-client-react';
import { JewelArt } from '@/components/jewel-art';
import { imagesOf, mediaUrl } from '@/lib/media';

export function Photo({ img, eager = false, className = '', fit = 'cover', position }: { img: ProductImage; eager?: boolean; className?: string; fit?: 'cover' | 'contain'; position?: string }) {
  return (
    <picture className={`block h-full w-full ${fit === 'contain' ? 'bg-white' : ''}`}>
      <source srcSet={mediaUrl(img.avif)} type="image/avif" />
      <img
        src={mediaUrl(img.webp)}
        alt={img.alt}
        width={img.width}
        height={img.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        style={position ? { objectPosition: position } : undefined}
        className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'} ${className}`}
        data-testid={`img-${img.id}`}
      />
    </picture>
  );
}

type MediaProduct = Pick<Product, 'imageKind' | 'finish' | 'name'> & { images?: ProductImage[]; id?: number };

/** Shared catalogue media: real photograph when the API provides one, otherwise an illustrative study. */
export function ProductMedia({ p, index = 0, eager, tone = 'light', variant, className }: { p: MediaProduct; index?: number; eager?: boolean; tone?: 'light' | 'dark'; variant?: number; className?: string }) {
  const imgs = imagesOf(p);
  const img = imgs[Math.min(index, imgs.length - 1)];
  if (img) return <Photo img={img} eager={eager} fit="contain" className={className} />;
  return <JewelArt kind={p.imageKind} finish={p.finish} tone={tone} variant={variant ?? p.id ?? 0} label={`Illustrative study of ${p.name}`} />;
}

/** For stored lines (cart) that only keep a handle: look the photos up in the catalogue. */
export function HandleMedia({ handle, imageKind, finish, name }: { handle: string; imageKind: string; finish: string; name: string }) {
  const { data } = useGetCatalogue();
  const p = data?.products.find((x) => x.handle === canonicalProductHandle(handle));
  return <ProductMedia p={p ?? { imageKind, finish, name }} />;
}
