import { useEffect, useMemo, useState } from 'react';
import { Link } from 'wouter';
import { Check, X } from 'lucide-react';
import { useGetCatalogue } from '@workspace/api-client-react';
import { ProductMedia } from '@/components/product-media';
import { hasPhotos } from '@/lib/media';
import { canonicalProductHandles } from '@/lib/product-aliases';
import { GridSkeleton, LoadError } from '@/components/product-card';
import { inr, useStore } from '@/lib/store';
import { sizesFor, useSeo } from '@/lib/site';

export default function StackStudio() {
  useSeo('Stack Studio', 'Choose exactly three pieces, see them together and preview the stack total. Sample prices.');
  const { data, isLoading, isError, refetch } = useGetCatalogue();
  const { addToCart } = useStore();
  const [picked, setPicked] = useState<string[]>(() => {
    try { return canonicalProductHandles(JSON.parse(localStorage.getItem('dd-stack') ?? '[]')); } catch { return []; }
  });
  const [filter, setFilter] = useState('all');
  const [added, setAdded] = useState(false);
  useEffect(() => localStorage.setItem('dd-stack', JSON.stringify(picked)), [picked]);

  const products = data?.products ?? [];
  const chosen = useMemo(() => picked.map((h) => products.find((p) => p.handle === h)).filter((p): p is NonNullable<typeof p> => !!p), [picked, products]);
  const kinds = useMemo(() => Array.from(new Set(products.map((p) => p.imageKind))), [products]);
  const pct = data?.bundleDiscountPercent ?? 10;
  const subtotal = chosen.reduce((a, p) => a + p.price, 0);
  const saving = chosen.length === 3 ? Math.round((subtotal * pct) / 100) : 0;
  const full = chosen.length === 3;

  const toggle = (h: string) => {
    setAdded(false);
    setPicked((c) => (c.includes(h) ? c.filter((x) => x !== h) : c.length >= 3 ? c : [...c, h]));
  };
  const addAll = () => {
    if (!full) return;
    const stackId = `stack-${chosen.map((p) => p.id).join('-')}`;
    chosen.forEach((p, i) => addToCart({ productId: p.id, handle: p.handle, name: p.name, price: p.price, finish: p.finish, imageKind: p.imageKind, size: sizesFor(p.imageKind)[1] ?? sizesFor(p.imageKind)[0] ?? null, stackId }, i === 2));
    setAdded(true);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10">
      <header className="grid gap-8 border-b hairline pb-12 pt-16 md:grid-cols-2 md:pt-24">
        <div>
          <p className="eyebrow text-muted-foreground">Stack Studio</p>
          <h1 className="font-display fade-in mt-5 text-6xl leading-[.95] md:text-8xl">Choose<br /><em>exactly three.</em></h1>
        </div>
        <p className="self-end max-w-md text-[15px] leading-relaxed text-muted-foreground">
          Select three pieces to see them composed together. Your stack is saved on this device. The {pct}% stack saving shown here is a preview and not yet a confirmed offer.
        </p>
      </header>

      <div className="grid gap-12 pt-10 md:grid-cols-[1fr_400px]">
        <div>
          <div className="mb-8 flex gap-2 overflow-x-auto">
            {['all', ...kinds].map((k) => (
              <button key={k} onClick={() => setFilter(k)} className={`whitespace-nowrap border px-4 py-2 text-xs capitalize transition-colors ${filter === k ? 'is-selected' : 'hairline hover:border-foreground'}`} data-testid={`button-stack-filter-${k}`}>{k}</button>
            ))}
          </div>
          {isLoading ? <GridSkeleton n={6} /> : isError ? <LoadError onRetry={() => refetch()} /> : (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {products.filter((p) => filter === 'all' || p.imageKind === filter).sort((a, b) => Number(hasPhotos(b)) - Number(hasPhotos(a))).map((p) => {
                const on = picked.includes(p.handle);
                const disabled = !on && full;
                return (
                  <button key={p.id} onClick={() => toggle(p.handle)} disabled={disabled} aria-pressed={on} className={`group text-left transition-opacity ${disabled ? 'opacity-35' : ''}`} data-testid={`button-stack-pick-${p.handle}`}>
                    <div className={`shimmer relative aspect-[4/5] border ${on ? 'border-foreground' : 'hairline'}`}>
                      <div className="lift h-full"><ProductMedia p={p} /></div>
                      <span className={`absolute right-3 top-3 grid h-7 w-7 place-items-center border text-[11px] ${on ? 'is-selected' : 'hairline bg-background/90'}`}>
                        {on ? picked.indexOf(p.handle) + 1 : ''}
                      </span>
                    </div>
                    <p className="product-title font-display mt-3 text-lg leading-tight">{p.name}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">{p.finish} · {inr(p.price)}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside className="md:sticky md:top-28 md:self-start">
          <div className="border border-foreground p-6">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Your stack</p>
              <p className="eyebrow tabular-nums" data-testid="text-stack-count">{chosen.length} / 3</p>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => {
                const p = chosen[i];
                return (
                  <div key={i} className="relative aspect-[4/5] border hairline">
                    {p ? (
                      <div className="fade-in h-full">
                        <ProductMedia p={p} tone="dark" variant={i} />
                        <button onClick={() => toggle(p.handle)} aria-label={`Remove ${p.name}`} className="absolute right-1 top-1 grid h-6 w-6 place-items-center bg-background" data-testid={`button-stack-remove-${i}`}><X className="h-3 w-3" /></button>
                      </div>
                    ) : (
                      <div className="grid h-full place-items-center"><span className="font-display text-3xl text-muted-foreground/50">{String(i + 1).padStart(2, '0')}</span></div>
                    )}
                  </div>
                );
              })}
            </div>
            <ul className="mt-5 min-h-[72px] space-y-1.5 text-sm">
              {chosen.map((p) => <li key={p.id} className="flex justify-between"><span className="product-title">{p.name}</span><span className="tabular-nums">{inr(p.price)}</span></li>)}
              {chosen.length === 0 && <li className="text-muted-foreground">Select a first piece to begin.</li>}
            </ul>
            <dl className="mt-5 space-y-2 border-t hairline pt-4 text-sm">
              <div className="flex justify-between"><dt>Subtotal (sample)</dt><dd className="tabular-nums" data-testid="text-stack-subtotal">{inr(subtotal)}</dd></div>
              <div className="flex justify-between text-muted-foreground"><dt>Preview stack saving ({pct}%)</dt><dd className="tabular-nums" data-testid="text-stack-saving">{full ? `-${inr(saving)}` : 'At three pieces'}</dd></div>
              <div className="flex justify-between border-t hairline pt-3 text-base"><dt>Stack total</dt><dd className="tabular-nums" data-testid="text-stack-total">{inr(subtotal - saving)}</dd></div>
            </dl>
            <button onClick={addAll} disabled={!full} className="btn-ink mt-6 w-full" data-testid="button-stack-add-all">
              {added ? <><Check className="h-3.5 w-3.5" /> Added to bag</> : full ? 'Add all three' : `Choose ${3 - chosen.length} more`}
            </button>
            {chosen.length > 0 && <button onClick={() => { setPicked([]); setAdded(false); }} className="link-underline mt-4 text-[11px] uppercase tracking-[.16em] text-muted-foreground" data-testid="button-stack-clear">Clear stack</button>}
            <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">Saving is illustrative and unconfirmed. Ring and bracelet pieces are added in a standard size; for another size, add from the <Link href="/collections/all" className="underline">product page</Link>.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
