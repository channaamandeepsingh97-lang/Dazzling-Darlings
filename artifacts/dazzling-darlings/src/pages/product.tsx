import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'wouter';
import { Heart } from 'lucide-react';
import { useGetCatalogue } from '@workspace/api-client-react';
import { JewelArt } from '@/components/jewel-art';
import { ProductGalleryView, useProductGallery } from '@/components/product-media';
import { imagesOf } from '@/lib/media';
import { canonicalProductHandle } from '@/lib/product-aliases';
import { LoadError, ProductCard } from '@/components/product-card';
import { brandClaims } from '@/config/brand-claims';
import { inr, useStore } from '@/lib/store';
import { sizesFor, useReveal, useSeo } from '@/lib/site';

const VIEWS = [
  { tone: 'light' as const, variant: 0, label: 'Study I' },
  { tone: 'dark' as const, variant: 1, label: 'Study II' },
  { tone: 'light' as const, variant: 2, label: 'Detail', zoom: true },
];

const categoryPath = (type: string) => {
  const slug = type.toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `/collections/${slug.endsWith('s') ? slug : `${slug}s`}`;
};

export default function ProductPage() {
  const { handle } = useParams<{ handle: string }>();
  const [, navigate] = useLocation();
  const { data, isLoading, isError, refetch } = useGetCatalogue();
  const { addToCart, toggleWish, isWished } = useStore();
  const normalizedHandle = canonicalProductHandle(handle ?? '');
  const p = data?.products.find((x) => x.handle === normalizedHandle);
  const gallery = useProductGallery(p);
  const [studyView, setStudyView] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [sizeErr, setSizeErr] = useState(false);
  useEffect(() => {
    if (handle && normalizedHandle !== handle) navigate(`/products/${normalizedHandle}`, { replace: true });
  }, [handle, normalizedHandle, navigate]);
  const photos = p ? imagesOf(p) : [];
  const publicOrigin = (import.meta.env.VITE_PUBLIC_SITE_URL ?? '').trim().replace(/\/+$/, '');
  const structuredProduct = p && !p.isSample && publicOrigin ? {
    '@type': 'Product',
    name: p.name,
    description: p.description,
    image: photos.map((photo) => new URL(photo.webp, publicOrigin).href),
    brand: { '@type': 'Brand', name: 'Dazzling Darlings' },
    offers: {
      '@type': 'Offer',
      url: `${publicOrigin}/products/${p.handle}`,
      priceCurrency: 'INR',
      price: p.price,
    },
  } : undefined;
  useSeo(
    p ? p.name : isLoading ? 'Loading piece' : 'Piece not found',
    p ? `${p.name}, ${p.finish.toLowerCase()} ${p.type.toLowerCase()} in the fashion jewellery edit. ${p.description}` : 'Browse the jewellery catalogue.',
    {
      indexable: Boolean(p && !p.isSample),
      canonicalPath: `/products/${p?.handle ?? normalizedHandle}`,
      pageType: 'product',
      image: photos[0]?.webp,
      structuredData: structuredProduct,
      breadcrumbs: p ? [
        { name: 'Home', path: '/' },
        { name: 'Shop', path: '/collections/all' },
        { name: p.type, path: categoryPath(p.type) },
        { name: p.name, path: `/products/${p.handle}` },
      ] : [],
    },
  );
  const sizes = p ? sizesFor(p.imageKind) : [];
  const siblings = useMemo(() => (data && p ? data.products.filter((x) => x.imageKind === p.imageKind && x.id !== p.id) : []), [data, p]);
  const related = useMemo(() => (data && p ? data.products.filter((x) => x.id !== p.id && x.collections.some((c) => p.collections.includes(c))).slice(0, 4) : []), [data, p]);
  const ref = useReveal<HTMLDivElement>([related]);

  if (isLoading)
    return (
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 md:grid-cols-2 md:px-10">
        <div className="skeleton aspect-[4/5]" />
        <div className="space-y-4 pt-10"><div className="skeleton h-12 w-2/3" /><div className="skeleton h-5 w-1/4" /><div className="skeleton h-24 w-full" /></div>
      </div>
    );
  if (isError) return <div className="mx-auto max-w-3xl px-5 py-24"><LoadError onRetry={() => refetch()} /></div>;
  if (!p)
    return (
      <div className="mx-auto max-w-3xl px-5 py-32 text-center">
        <p className="eyebrow text-muted-foreground">Not in the edit</p>
        <h1 className="font-display mt-6 text-5xl">We could not find that piece.</h1>
        <Link href="/collections/all" className="btn-ink mt-10" data-testid="link-back-shop">Return to the edit</Link>
      </div>
    );

  const wished = isWished(p.handle);
  const add = () => {
    if (sizes.length && !size) return setSizeErr(true);
    addToCart({ productId: p.id, handle: p.handle, name: p.name, price: p.price, finish: p.finish, imageKind: p.imageKind, size });
  };
  const photo = photos.length > 0;
  const views = photo ? gallery.images.map((im) => ({ tone: 'light' as const, variant: 0, label: im.label, zoom: false })) : VIEWS;
  const vi = photo ? gallery.activeIndex : Math.min(studyView, views.length - 1);
  const v = views[vi];
  const img = photo ? gallery.images[vi] : null;
  const details: [string, { confirmed: boolean; value: string }][] = [
    ['Base metal', brandClaims.baseMetal],
    ['Plating', brandClaims.platingType],
    ['Water exposure', brandClaims.waterResistance],
    ['Skin sensitivity', brandClaims.hypoallergenic],
    ['Warranty', brandClaims.warranty],
  ];

  return (
    <div ref={ref}>
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pt-10 md:grid-cols-[120px_1fr_1fr] md:gap-12 md:px-10 md:pt-14">
        <div className="order-2 md:order-1">
          {views.length > 1 && (
            <ol className="flex gap-2 overflow-x-auto md:flex-col md:gap-0 md:border-t hairline" aria-label={photo ? 'Photographs of this piece' : 'Illustrative studies'}>
              {views.map((x, i) => (
                <li key={i}>
                  <button onClick={() => (photo ? gallery.goTo(i) : setStudyView(i))} aria-label={`Show ${photo ? 'photograph' : 'study'} ${i + 1} of ${views.length}: ${x.label}`} aria-pressed={vi === i} className={`group flex w-full items-baseline gap-2 border px-3 py-3 text-left transition-colors md:border-0 md:border-b md:px-0 ${vi === i ? 'border-foreground md:border-[var(--hair)]' : 'hairline text-muted-foreground hover:text-foreground'}`} data-testid={`button-view-${i}`}>
                    <span className={`font-display text-xl tabular-nums ${vi === i ? 'text-[var(--maroon)]' : ''}`}>{String(i + 1).padStart(2, '0')}</span>
                    <span className="eyebrow min-w-0 whitespace-normal text-[8.5px]">{x.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          {photo && <p className="eyebrow mt-3 hidden text-[8.5px] text-muted-foreground md:block">{photos.length} {photos.length === 1 ? 'photograph' : 'photographs'} · one piece</p>}
        </div>
        <div className="order-1 md:order-2">
          <div className="shimmer relative aspect-[4/5] overflow-hidden border hairline bg-[#f1f0ee]">
            {photo ? (
              <ProductGalleryView p={p} gallery={gallery} eager className="absolute inset-0" />
            ) : (
              <div key={vi} className="fade-in h-full" style={v.zoom ? { transform: 'scale(1.6)', transformOrigin: '50% 45%' } : undefined}>
                <JewelArt kind={p.imageKind} finish={p.finish} tone={v.tone} variant={v.variant} />
              </div>
            )}
            <span className={`eyebrow absolute bottom-4 left-4 bg-background/90 px-2 py-1 text-[9px] ${img ? 'text-[var(--maroon)]' : 'text-muted-foreground'}`} data-testid="text-media-label">{img ? `Owner photograph ${vi + 1}/${gallery.images.length} · ${img.label}` : `${v.label} · Concept illustration, not product photography`}</span>
          </div>
        </div>
        <div className="order-3 md:sticky md:top-28 md:self-start md:pt-6">
          <nav className="eyebrow text-[9.5px] text-muted-foreground"><Link href="/collections/all">Shop</Link> / {p.type}</nav>
          <h1 className="font-display mt-5 text-5xl leading-[1] md:text-6xl" data-testid="text-product-name">{p.name}</h1>
          <div className="mt-5 flex items-baseline gap-3">
            <p className="text-xl tabular-nums" data-testid="text-product-price">{inr(p.price)}</p>
            <span className="eyebrow border hairline px-2 py-1 text-[9px]">Sample price</span>
          </div>
          <p className="mt-8 max-w-md text-[15px] leading-relaxed text-muted-foreground">{p.description}</p>

          <div className="mt-10">
            <p className="eyebrow mb-3">Finish · {p.finish}</p>
            <div className="flex flex-wrap gap-2">
              <span className="border border-foreground px-4 py-2 text-xs">{p.finish}</span>
              {siblings.filter((s) => s.finish !== p.finish).slice(0, 2).map((s) => (
                <Link key={s.id} href={`/products/${s.handle}`} className="border hairline px-4 py-2 text-xs transition-colors hover:border-foreground" data-testid={`link-variant-${s.handle}`}>{s.finish} · <span className="product-title">{s.name}</span></Link>
              ))}
            </div>
          </div>

          {sizes.length > 0 && (
            <div className="mt-8">
              <p className="eyebrow mb-3">Size {size ? `· ${size}` : ''}</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
                {sizes.map((s) => (
                  <button key={s} role="radio" aria-checked={size === s} onClick={() => { setSize(s); setSizeErr(false); }} className={`h-11 min-w-11 border px-4 text-sm transition-colors ${size === s ? 'is-selected' : 'hairline hover:border-foreground'}`} data-testid={`button-size-${s}`}>{s}</button>
                ))}
              </div>
              <p className={`mt-3 text-xs ${sizeErr ? 'text-foreground' : 'text-muted-foreground'}`} role={sizeErr ? 'alert' : undefined}>{sizeErr ? 'Please choose a size first.' : 'Indicative sizes. A size guide is being prepared.'}</p>
            </div>
          )}

          <div className="mt-10 grid grid-cols-[1fr_auto] gap-3">
            <button onClick={add} className="btn-ink" data-testid="button-add-to-cart">Add to bag</button>
            <button onClick={() => toggleWish(p.handle)} aria-pressed={wished} aria-label="Toggle wishlist" className="btn-line w-12 px-0" data-testid="button-product-wish"><Heart className="h-4 w-4" strokeWidth={1.3} fill={wished ? 'currentColor' : 'none'} /></button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">Saved to your bag on this device. Checkout coming soon.</p>

          <dl className="mt-12 border-t hairline">
            {details.map(([k, c]) => (
              <div key={k} className="flex justify-between gap-6 border-b hairline py-3.5 text-sm">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right">{c.confirmed ? c.value : <span className="text-muted-foreground">Awaiting confirmation</span>}</dd>
              </div>
            ))}
          </dl>
          <Link href="/pages/care" className="link-underline eyebrow mt-6 inline-block pb-1" data-testid="link-care">Care notes</Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10">
          <h2 className="font-display reveal mb-12 text-5xl">Wear it with</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
            {related.map((r, i) => <ProductCard key={r.id} p={r} index={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}
