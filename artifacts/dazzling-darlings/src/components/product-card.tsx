import { useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, ArrowUpRight, Eye, Heart } from 'lucide-react';
import type { Product } from '@workspace/api-client-react';
import { ProductGalleryView, useProductGallery } from '@/components/product-media';
import { hasPhotos } from '@/lib/media';
import { inr, useStore } from '@/lib/store';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function ProductCard({ p, index = 0, tone = 'light', productBadge }: { p: Product; index?: number; tone?: 'light' | 'dark'; productBadge?: string }) {
  const { isWished, toggleWish } = useStore();
  const [quickOpen, setQuickOpen] = useState(false);
  const gallery = useProductGallery(p);
  const quickGallery = useProductGallery(p);
  const wished = isWished(p.handle);
  const photo = hasPhotos(p);
  return (
    <article className="pcard group relative reveal" style={{ transitionDelay: `${(index % 4) * 70}ms` }} data-testid={`card-product-${p.id}`}>
      <div className="pcard-media shimmer relative aspect-[4/5] overflow-hidden">
        <ProductGalleryView p={p} gallery={gallery} tone={tone} eager={index < 4} className="lift" linkTo={`/products/${p.handle}`} />
        {productBadge && <span className="pcard-new-badge eyebrow absolute left-3 top-3 z-20 px-2 py-1">{productBadge}</span>}
        <span className="pcard-badge eyebrow absolute bottom-3 left-3 z-20 px-2 py-1 text-[8.5px]">{photo ? 'Photograph' : 'Concept study'} · {p.isSample ? 'Sample price' : 'Atelier price'}</span>
        <Link href={`/products/${p.handle}`} className="pcard-go absolute bottom-3 right-3 z-20 grid h-9 w-9 place-items-center" aria-label={`View ${p.name}`} data-testid={`link-product-${p.handle}`}>
          <ArrowUpRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
      <Link href={`/products/${p.handle}`} className="block" data-testid={`link-product-details-${p.handle}`}>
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
        onClick={() => setQuickOpen(true)}
        className="pcard-quick absolute bottom-[4.5rem] left-3 z-20 inline-flex items-center gap-2 px-3 py-2 text-[9px] font-semibold uppercase tracking-[.15em]"
        aria-label={`Quick view ${p.name}`}
        data-testid={`button-quick-view-${p.handle}`}
      >
        <Eye className="h-3.5 w-3.5" /> Quick view
      </button>
      <button
        type="button"
        onClick={() => toggleWish(p.handle)}
        aria-pressed={wished}
        aria-label={wished ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
        className={`pcard-wish absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center ${wished ? 'is-wished' : ''}`}
        data-testid={`button-wish-${p.handle}`}
      >
        <Heart className="h-4 w-4" strokeWidth={1.8} fill={wished ? 'currentColor' : 'none'} />
      </button>
      <Dialog open={quickOpen} onOpenChange={setQuickOpen}>
        <DialogContent className="max-w-4xl border-[var(--hair)] bg-[var(--paper)] p-4 sm:p-7">
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,.85fr)] md:items-center">
            <div className="aspect-[4/5] overflow-hidden bg-white">
              <ProductGalleryView p={p} gallery={quickGallery} tone={tone} eager />
            </div>
            <div className="py-5 md:py-8">
              <DialogHeader className="text-left">
                <p className="eyebrow text-muted-foreground">{p.type} · {p.finish}</p>
                <DialogTitle className="product-title mt-3 text-4xl font-bold leading-[.98]">{p.name}</DialogTitle>
                <DialogDescription className="mt-4 text-sm leading-relaxed">{p.description}</DialogDescription>
              </DialogHeader>
              <div className="mt-6 flex items-center gap-3">
                <p className="text-lg tabular-nums">{inr(p.price)}</p>
                {p.isSample && <span className="eyebrow border hairline px-2 py-1 text-[8px]">Sample price</span>}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Visible finish and styling are shown in the owner-supplied photographs. Unconfirmed product details are not assumed.</p>
              <Link href={`/products/${p.handle}`} onClick={() => setQuickOpen(false)} className="btn-ink mt-7 w-full md:w-auto" data-testid={`link-quick-view-product-${p.handle}`}>
                View product <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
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
