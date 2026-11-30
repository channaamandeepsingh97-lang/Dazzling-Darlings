import { Link } from 'wouter';
import { ArrowUpRight, Heart } from 'lucide-react';
import type { Product } from '@workspace/api-client-react';
import { ProductMedia } from '@/components/product-media';
import { hasPhotos } from '@/lib/media';
import { inr, useStore } from '@/lib/store';

export function ProductCard({ p, index = 0, tone = 'light' }: { p: Product; index?: number; tone?: 'light' | 'dark' }) {
  const { isWished, toggleWish } = useStore();
  const wished = isWished(p.handle);
  const photo = hasPhotos(p);
  return (
    <article className="pcard group relative reveal" style={{ transitionDelay: `${(index % 4) * 70}ms` }} data-testid={`card-product-${p.id}`}>
      <Link href={`/products/${p.handle}`} className="block" data-testid={`link-product-${p.handle}`}>
        <div className="pcard-media shimmer relative aspect-[4/5] overflow-hidden">
          <div className="lift h-full w-full">
            <ProductMedia p={p} tone={tone} />
          </div>
          <span className="pcard-badge eyebrow absolute bottom-3 left-3 px-2 py-1 text-[8.5px]">{photo ? 'Photograph' : 'Concept study'} · Sample price</span>
          <span className="pcard-go absolute bottom-3 right-3 grid h-9 w-9 place-items-center" aria-hidden><ArrowUpRight className="h-4 w-4" strokeWidth={2} /></span>
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="pcard-name text-[1.05rem] font-semibold leading-tight">{p.name}</h3>
            <p className="mt-1 text-[11px] uppercase tracking-[.18em] text-muted-foreground">
              {p.type} · {p.finish}
            </p>
          </div>
          <p className="pcard-price whitespace-nowrap px-2 py-0.5 text-sm font-semibold tabular-nums" data-testid={`text-price-${p.id}`}>{inr(p.price)}</p>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggleWish(p.handle)}
        aria-pressed={wished}
        aria-label={wished ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
        className={`pcard-wish absolute right-3 top-3 grid h-10 w-10 place-items-center ${wished ? 'is-wished' : ''}`}
        data-testid={`button-wish-${p.handle}`}
      >
        <Heart className="h-4 w-4" strokeWidth={1.8} fill={wished ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}

export function GridSkeleton({ n = 8 }: { n?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/5]" />
          <div className="skeleton mt-4 h-5 w-2/3" />
          <div className="skeleton mt-2 h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="border hairline px-6 py-16 text-center" data-testid="status-error">
      <p className="eyebrow text-muted-foreground">Connection interrupted</p>
      <p className="font-display mt-4 text-3xl">The collection could not be loaded.</p>
      <button className="btn-line mt-8" onClick={onRetry} data-testid="button-retry">Try again</button>
    </div>
  );
}
