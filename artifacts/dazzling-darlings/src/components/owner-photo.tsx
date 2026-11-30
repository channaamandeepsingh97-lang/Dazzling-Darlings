import { FOLDED_STUDS } from '@/lib/media';

export function OwnerPhoto({ className = '', eager = false }: { className?: string; eager?: boolean }) {
  return (
    <picture>
      <source srcSet={FOLDED_STUDS.avif} type="image/avif" />
      <img
        src={FOLDED_STUDS.webp}
        alt={FOLDED_STUDS.alt}
        width={FOLDED_STUDS.width}
        height={FOLDED_STUDS.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
        data-testid="img-folded-studs"
      />
    </picture>
  );
}
