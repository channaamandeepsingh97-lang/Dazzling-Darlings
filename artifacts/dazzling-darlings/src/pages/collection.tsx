import { hasPhotos } from '@/lib/media';
import { useMemo, useState } from 'react';
import { Link, useParams, useSearch } from 'wouter';
import { useGetCatalogue } from '@workspace/api-client-react';
import { GridSkeleton, LoadError, ProductCard } from '@/components/product-card';
import { inr } from '@/lib/store';
import { useReveal, useSeo } from '@/lib/site';

const singular = (s: string) => s.toLowerCase().replace(/s$/, '');

export default function CollectionPage() {
  const { handle = 'all' } = useParams<{ handle: string }>();
  const search = useSearch();
  const initialQ = new URLSearchParams(search).get('q') ?? '';
  const { data, isLoading, isError, refetch } = useGetCatalogue();
  const [q, setQ] = useState(initialQ);
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setQ(initialQ);
  }
  const [type, setType] = useState('all');
  const [finish, setFinish] = useState('all');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState('featured');

  const collection = data?.collections.find((c) => c.handle === handle);
  const base = useMemo(() => {
    const all = data?.products ?? [];
    if (handle === 'all') return all;
    const inCol = all.filter((p) => p.collections.includes(handle));
    return inCol.length ? inCol : all.filter((p) => singular(p.type) === singular(handle) || p.imageKind === singular(handle));
  }, [data, handle]);
  const known = handle === 'all' || !!collection || base.length > 0;
  const title = handle === 'all' ? 'All pieces' : collection?.title ?? handle.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
  useSeo(known ? title : 'Edit not found', collection?.subtitle ?? `Browse ${title.toLowerCase()} from the Dazzling Darlings preview collection. Sample prices.`);

  const types = useMemo(() => Array.from(new Set(base.map((p) => p.type))).sort(), [base]);
  const ceiling = useMemo(() => Math.max(0, ...base.map((p) => p.price)), [base]);
  const cap = maxPrice ?? ceiling;

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const r = base.filter(
      (p) =>
        (type === 'all' || p.type === type) &&
        (finish === 'all' || p.finish === finish) &&
        p.price <= cap &&
        (!needle || `${p.name} ${p.type} ${p.finish} ${p.description} ${p.imageKind}`.toLowerCase().includes(needle)),
    );
    if (sort === 'featured') r.sort((a, b) => Number(hasPhotos(b)) - Number(hasPhotos(a)));
    if (sort === 'price-asc') r.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') r.sort((a, b) => b.price - a.price);
    if (sort === 'name') r.sort((a, b) => a.name.localeCompare(b.name));
    return r;
  }, [base, q, type, finish, cap, sort]);
  const ref = useReveal<HTMLDivElement>([items]);
  const reset = () => { setQ(''); setType('all'); setFinish('all'); setMaxPrice(null); setSort('featured'); };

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
        <p className="mt-4 max-w-lg text-muted-foreground">{collection?.subtitle ?? 'The complete preview edit, every piece illustrated as an original study.'}</p>
        {data && (
          <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
            {[{ handle: 'all', title: 'All' }, ...data.collections].map((c) => (
              <Link key={c.handle} href={`/collections/${c.handle}`} className={`whitespace-nowrap border px-4 py-2 text-xs transition-colors ${c.handle === handle ? 'is-selected' : 'hairline hover:border-foreground'}`} data-testid={`link-chip-${c.handle}`}>{c.title}</Link>
            ))}
          </div>
        )}
      </header>

      <div className="sticky top-16 z-30 -mx-5 grid grid-cols-2 gap-x-5 gap-y-3 border-b hairline bg-background/95 px-5 py-4 backdrop-blur-sm md:top-20 md:-mx-10 md:grid-cols-[2fr_1fr_1fr_1.4fr_1fr] md:px-10">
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
        <label className="flex items-center gap-3 text-xs">
          <span className="whitespace-nowrap text-muted-foreground">Up to <span className="tabular-nums text-foreground">{inr(cap)}</span></span>
          <input type="range" min={0} max={ceiling || 1} step={50} value={cap} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-[#0f0f0f]" aria-label="Maximum price" data-testid="input-price" />
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="field" aria-label="Sort" data-testid="select-sort">
          <option value="featured">Featured</option>
          <option value="price-asc">Price, low to high</option>
          <option value="price-desc">Price, high to low</option>
          <option value="name">Name, A to Z</option>
        </select>
      </div>

      <div className="flex items-center justify-between py-6 text-xs text-muted-foreground">
        <span data-testid="text-result-count">{isLoading ? 'Loading' : `${items.length} ${items.length === 1 ? 'piece' : 'pieces'}`} · sample prices</span>
        <button onClick={reset} className="link-underline uppercase tracking-[.16em]" data-testid="button-reset-filters">Reset</button>
      </div>

      {isLoading ? <GridSkeleton /> : isError ? <LoadError onRetry={() => refetch()} /> : items.length === 0 ? (
        <div className="border hairline py-24 text-center" data-testid="status-empty">
          <p className="font-display text-4xl">Nothing quite matches.</p>
          <p className="mt-3 text-sm text-muted-foreground">Loosen a filter, or start again.</p>
          <button onClick={reset} className="btn-line mt-8" data-testid="button-empty-reset">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-14 md:grid-cols-4 md:gap-x-6">
          {items.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
        </div>
      )}
    </div>
  );
}
