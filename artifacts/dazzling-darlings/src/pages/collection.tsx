import { hasPhotos } from '@/lib/media';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams, useSearch } from 'wouter';
import { useGetCatalogue } from '@workspace/api-client-react';
import { GridSkeleton, LoadError, ProductCard } from '@/components/product-card';
import { inr } from '@/lib/store';
import { useReveal, useSeo } from '@/lib/site';

const singular = (s: string) => s.toLowerCase().replace(/s$/, '');
const categoryHandle = (type: string) => {
  const slug = type.toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return slug.endsWith('s') ? slug : `${slug}s`;
};
const PAGE_SIZE = 12;

export default function CollectionPage() {
  const { handle = 'all' } = useParams<{ handle: string }>();
  const [, navigate] = useLocation();
  const search = useSearch();
  const initialQ = new URLSearchParams(search).get('q') ?? '';
  const initialSort = new URLSearchParams(search).get('sort') ?? 'featured';
  const { data, isLoading, isError, refetch } = useGetCatalogue();
  const [q, setQ] = useState(initialQ);
  const [lastSearch, setLastSearch] = useState(search);
  const [type, setType] = useState('all');
  const [finish, setFinish] = useState('all');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  if (search !== lastSearch) {
    setLastSearch(search);
    setQ(initialQ);
    setSort(initialSort);
  }

  const collection = data?.collections.find((c) => c.handle === handle);
  const matchingCategory = data?.products.find((p) => singular(p.type) === singular(handle));
  const canonicalCategoryHandle = matchingCategory ? categoryHandle(matchingCategory.type) : handle;
  useEffect(() => {
    if (matchingCategory && canonicalCategoryHandle !== handle) {
      navigate(`/collections/${canonicalCategoryHandle}`, { replace: true });
    }
  }, [matchingCategory, canonicalCategoryHandle, handle, navigate]);
  const base = useMemo(() => {
    const all = data?.products ?? [];
    if (handle === 'all') return all;
    const inCol = all.filter((p) => p.collections.includes(handle));
    return inCol.length ? inCol : all.filter((p) => singular(p.type) === singular(handle) || p.imageKind === singular(handle));
  }, [data, handle]);
  const handchainsCollection = handle === 'handchains' || handle === 'handchain';
  const known = handle === 'all' || handchainsCollection || !!collection || base.length > 0;
  const title = handle === 'all' ? 'Explore Our Collection' : handchainsCollection ? 'Handchains' : collection?.title ?? handle.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());

  const types = useMemo(() => Array.from(new Set(base.map((p) => p.type))).sort(), [base]);
  const ceiling = useMemo(() => Math.max(0, ...base.map((p) => p.price)), [base]);
  const cap = maxPrice ?? ceiling;

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const r = base.filter(
      (p) =>
        (type === 'all' || p.type === type) &&
        (finish === 'all' || p.finish === finish) &&
        p.price >= minPrice &&
        p.price <= cap &&
        (!needle || `${p.name} ${p.type} ${p.finish} ${p.description} ${p.imageKind}`.toLowerCase().includes(needle)),
    );
    if (sort === 'featured') r.sort((a, b) => Number(hasPhotos(b)) - Number(hasPhotos(a)));
    if (sort === 'price-asc') r.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') r.sort((a, b) => b.price - a.price);
    if (sort === 'name') r.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'newest') {
      const order = data?.products ?? [];
      r.sort((a, b) => order.indexOf(b) - order.indexOf(a));
    }
    return r;
  }, [base, q, type, finish, minPrice, cap, sort, data]);
  const ref = useReveal<HTMLDivElement>([items]);
  useEffect(() => { setPage(1); setShowAll(false); }, [q, type, finish, minPrice, maxPrice, sort, handle]);
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const visibleItems = showAll ? items : items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const publicOrigin = (import.meta.env.VITE_PUBLIC_SITE_URL ?? '').trim().replace(/\/+$/, '');
  const actualProducts = items.filter((p) => !p.isSample);
  const collectionDescription = handle === 'all'
    ? 'Browse artificial jewellery online, including statement earrings, designer bangles, necklaces and bracelets for women from the Dazzling Darlings catalogue.'
    : `Explore ${title.toLowerCase()} in the Dazzling Darlings fashion jewellery catalogue. See owner-supplied product photographs and available details.`;
  const structuredCollection = publicOrigin && actualProducts.length > 0 ? {
    '@type': 'CollectionPage',
    name: title,
    description: collectionDescription,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: actualProducts.map((p, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${publicOrigin}/products/${p.handle}`,
        name: p.name,
      })),
    },
  } : undefined;
  useSeo(
    handle === 'all' ? 'Artificial jewellery online' : `${title} | Imitation jewellery`,
    collectionDescription,
    {
      indexable: known && items.length > 0 && items.every((p) => !p.isSample),
      canonicalPath: `/collections/${handle}`,
      structuredData: structuredCollection,
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Shop', path: '/collections/all' }, { name: title, path: `/collections/${handle}` }],
    },
  );
  const reset = () => { setQ(''); setType('all'); setFinish('all'); setMinPrice(0); setMaxPrice(null); setSort('featured'); setPage(1); setShowAll(false); };

  if (!isLoading && !isError && !known)
    return (
      <div className="mx-auto max-w-3xl px-5 py-32 text-center">
        <p className="eyebrow text-muted-foreground">Edit not found</p>
        <h1 className="font-display mt-6 text-5xl">This collection does not exist, yet.</h1>
        <Link href="/collections/all" className="btn-ink mt-10" data-testid="link-all">See all pieces</Link>
      </div>
    );

  return (
    <div ref={ref} className="mx-auto max-w-[1440px] px-5 md:px-10">
      <header className="border-b hairline pb-10 pt-16 md:pt-24">
        <nav className="eyebrow text-[9.5px] text-muted-foreground"><Link href="/">Home</Link> / <Link href="/collections/all">Shop</Link></nav>
        <h1 className="font-display fade-in mt-6 text-6xl md:text-8xl" data-testid="text-collection-title">{title}</h1>
        <p className="mt-4 max-w-lg text-muted-foreground">{collection?.subtitle ?? 'A considered edit of artificial jewellery for women, photographed by the atelier.'}</p>
        {data && (
          <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
            {[
              { handle: 'all', title: 'All pieces' },
              ...Array.from(new Set(data.products.map((p) => p.type))).sort().map((type) => ({ handle: categoryHandle(type), title: type.toLowerCase().includes('bracelet') ? 'Bracelets & Bangles' : type })),
            ].map((c) => (
              <Link key={c.handle} href={`/collections/${c.handle}`} aria-current={c.handle === handle ? 'page' : undefined} className={`whitespace-nowrap border px-4 py-2 text-xs transition-colors ${c.handle === handle || (handle === 'all' && c.handle === 'all') ? 'is-selected' : 'hairline hover:border-foreground'}`} data-testid={`link-chip-${c.handle}`}>{c.title}</Link>
            ))}
          </div>
        )}
      </header>

      <div className="sticky top-16 z-30 -mx-5 grid grid-cols-2 gap-x-5 gap-y-3 border-b hairline bg-background/95 px-5 py-4 backdrop-blur-sm md:top-20 md:-mx-10 md:grid-cols-[2fr_1fr_1fr_1.1fr_1.1fr_1fr] md:px-10">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search this edit" className="field col-span-2 md:col-span-1" aria-label="Search" data-testid="input-filter-search" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="field" aria-label="Type" data-testid="select-type">
          <option value="all">All types</option>
          {types.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={finish} onChange={(e) => setFinish(e.target.value)} className="field" aria-label="Finish" data-testid="select-finish">
          <option value="all">Any finish</option>
          <option value="Gold tone">Gold tone</option>
          <option value="Silver tone">Silver tone</option>
        </select>
        <label className="flex items-center gap-2 text-xs">
          <span className="whitespace-nowrap text-muted-foreground">From <span className="tabular-nums text-foreground">{inr(minPrice)}</span></span>
          <input type="range" min={0} max={ceiling || 1} step={50} value={minPrice} onChange={(e) => setMinPrice(Math.min(Number(e.target.value), cap))} className="w-full accent-[var(--maroon)]" aria-label="Minimum price" data-testid="input-min-price" />
        </label>
        <label className="flex items-center gap-2 text-xs">
          <span className="whitespace-nowrap text-muted-foreground">To <span className="tabular-nums text-foreground">{inr(cap)}</span></span>
          <input type="range" min={0} max={ceiling || 1} step={50} value={cap} onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice))} className="w-full accent-[var(--maroon)]" aria-label="Maximum price" data-testid="input-max-price" />
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="field" aria-label="Sort" data-testid="select-sort">
          <option value="featured">Featured</option>
          <option value="newest">Newest</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="name">Name, A to Z</option>
        </select>
      </div>

      <div className="flex items-center justify-between py-6 text-xs text-muted-foreground">
        <span data-testid="text-result-count">{isLoading ? 'Loading' : `Showing ${showAll ? 1 : items.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–${Math.min(items.length, showAll ? items.length : page * PAGE_SIZE)} of ${items.length} ${items.length === 1 ? 'piece' : 'pieces'}${items.length > 0 && items.every((p) => p.isSample) ? ' · sample prices' : ''}`}</span>
        <button onClick={reset} className="link-underline uppercase tracking-[.16em]" data-testid="button-reset-filters">Reset</button>
      </div>

      {isLoading ? <GridSkeleton /> : isError ? <LoadError onRetry={() => refetch()} /> : items.length === 0 ? (
        <div className="border hairline py-24 text-center" data-testid="status-empty">
          <p className="font-display text-4xl">{handchainsCollection ? 'The handchain edit is being arranged.' : 'Nothing quite matches.'}</p>
          <p className="mt-3 text-sm text-muted-foreground">{handchainsCollection ? 'Please check back when new pieces arrive.' : 'Loosen a filter, or start again.'}</p>
          <button onClick={reset} className="btn-line mt-8" data-testid="button-empty-reset">Clear filters</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-x-4 gap-y-14 md:grid-cols-4 md:gap-x-6">
            {visibleItems.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
          </div>
          {items.length > PAGE_SIZE && (
            <nav className="mt-16 flex flex-col items-center gap-5 border-t hairline py-8" aria-label="Collection pagination">
              {!showAll && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button type="button" onClick={() => setPage(Math.max(1, page - 1))} disabled={page <= 1} className="page-button" aria-label="Previous page">Previous</button>
                  {Array.from({ length: pageCount }, (_, i) => i + 1).map((pageNumber) => (
                    <button key={pageNumber} type="button" onClick={() => setPage(pageNumber)} aria-current={page === pageNumber ? 'page' : undefined} className={`page-button ${page === pageNumber ? 'is-current' : ''}`} aria-label={`Show page ${pageNumber}`}>
                      {pageNumber}
                    </button>
                  ))}
                  <button type="button" onClick={() => setPage(Math.min(pageCount, page + 1))} disabled={page >= pageCount} className="page-button" aria-label="Next page">Next</button>
                </div>
              )}
              {!showAll && visibleItems.length < items.length ? (
                <button type="button" onClick={() => setShowAll(true)} className="btn-line" data-testid="button-load-more">Load More Pieces</button>
              ) : showAll ? (
                <button type="button" onClick={() => { setShowAll(false); setPage(1); }} className="link-underline eyebrow" data-testid="button-show-pages">Return to pages</button>
              ) : null}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
