import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { useGetCatalogue } from '@workspace/api-client-react';
import { HeroStudy } from '@/components/hero-study';
import { JewelArt } from '@/components/jewel-art';
import { GridSkeleton, LoadError, ProductCard } from '@/components/product-card';
import { Newsletter } from '@/components/shell';
import { articles } from '@/lib/content';
import { useReveal, useSeo } from '@/lib/site';
import { hasPhoto } from '@/lib/media';

export default function Home() {
  useSeo('Indian jewellery atelier', 'Dazzling Darlings: an intimate jewellery atelier for everyday adornment. Preview collection with sample prices.');
  const { data, isLoading, isError, refetch } = useGetCatalogue();
  const ref = useReveal<HTMLDivElement>([data]);
  const [hover, setHover] = useState(0);
  const featured = useMemo(() => (data?.products ?? []).filter((p) => !hasPhoto(p.handle)).slice(0, 8), [data]);
  const collections = data?.collections ?? [];
  const hoverProduct = useMemo(() => {
    const c = collections[hover];
    const pool = (data?.products ?? []).filter((p) => !hasPhoto(p.handle));
    return pool.find((p) => c && p.collections.includes(c.handle)) ?? pool[hover % (pool.length || 1)];
  }, [collections, hover, data]);

  return (
    <div ref={ref}>
      {/* Hero */}
      <section className="mx-auto grid max-w-[1440px] md:grid-cols-[0.9fr_1.1fr]">
        <div className="order-first aspect-square md:order-last md:aspect-auto md:min-h-[760px]"><HeroStudy /></div>
        <div className="flex flex-col justify-between px-5 pb-12 pt-10 md:px-10 md:pb-16 md:pt-24">
          <p className="eyebrow fade-in text-[var(--maroon)]">Atelier No. 01 · Preview season</p>
          <div className="my-8 md:my-14">
            <h1 className="font-display fade-in text-[3rem] leading-[.92] md:text-[6.6rem]" style={{ animationDelay: '120ms' }}>
              Small<br />luxuries,<br /><em className="pl-[12%] text-[var(--maroon)]">worn daily.</em>
            </h1>
            <p className="fade-in mt-8 max-w-sm text-[15px] leading-relaxed text-muted-foreground" style={{ animationDelay: '300ms' }}>
              Jewellery for the twenty-something wardrobe: hoops for Monday, pearl-inspired details for dinner, a quiet stack for everything in between.
            </p>
          </div>
          <div className="fade-in flex flex-wrap gap-3" style={{ animationDelay: '420ms' }}>
            <Link href="/collections/all" className="btn-ink" data-testid="link-hero-shop">Enter the edit <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.3} /></Link>
            <Link href="/stack-studio" className="btn-line" data-testid="link-hero-stack">Build a stack</Link>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-y hairline py-5" aria-hidden>
        <div className="marquee-track flex w-max gap-12 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-12">
              {['Hoops', 'Pearls', 'Pendants', 'Studs', 'Rings', 'Bracelets', 'Gold tone', 'Silver tone', 'Stacks of three'].map((w) => (
                <span key={w} className="font-display text-2xl italic text-muted-foreground">{w} <span className="mx-6 not-italic">/</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Featured */}
      <section className="mx-auto max-w-[1440px] px-5 pt-28 md:px-10">
        <div className="reveal mb-14 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-muted-foreground">The first edit</p>
            <h2 className="font-display mt-4 text-5xl md:text-7xl">Pieces to begin with</h2>
          </div>
          <Link href="/collections/all" className="link-underline eyebrow hidden pb-1 md:inline" data-testid="link-featured-all">View all</Link>
        </div>
        {isLoading ? <GridSkeleton /> : isError ? <LoadError onRetry={() => refetch()} /> : featured.length === 0 ? (
          <p className="font-display text-3xl text-muted-foreground">The edit is being arranged. Please return shortly.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-14 md:grid-cols-4 md:gap-x-6">
            {featured.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
          </div>
        )}
      </section>

      {/* Atelier statement */}
      <section className="mx-auto mt-36 grid max-w-[1440px] items-center gap-12 px-5 md:grid-cols-12 md:px-10">
        <div className="reveal md:col-span-5">
          <div className="shimmer aspect-[4/5] border hairline"><JewelArt kind="studs" finish="Silver tone" label="Study of silver-tone floral studs" /></div>
          <p className="eyebrow mt-3 text-[9px] text-muted-foreground">Study · awaiting atelier photography</p>
        </div>
        <div className="reveal md:col-span-6 md:col-start-7">
          <p className="eyebrow text-muted-foreground">The atelier</p>
          <p className="font-display mt-6 text-4xl leading-[1.12] md:text-[3.4rem]">
            We think fine taste should not require a fine-jewellery budget. So we edit hard, keep the line small, and design every piece to be worn <em>more than once.</em>
          </p>
          <Link href="/pages/about" className="link-underline eyebrow mt-10 inline-block pb-1" data-testid="link-about">Read our story</Link>
        </div>
      </section>

      {/* Collection index */}
      <section className="on-dark bg-maroon mt-36">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 md:grid-cols-[1fr_1fr] md:px-10">
          <div>
            <p className="eyebrow text-background/50">Index of edits</p>
            <h2 className="font-display mt-4 text-5xl md:text-6xl">Every collection</h2>
            {isLoading ? (
              <div className="mt-10 space-y-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-8 w-2/3 bg-white/5" />)}</div>
            ) : (
              <ol className="mt-10">
                {collections.map((c, i) => (
                  <li key={c.handle} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}>
                    <Link href={`/collections/${c.handle}`} className="group flex items-baseline gap-5 border-b border-white/10 py-3.5" data-testid={`link-collection-${c.handle}`}>
                      <span className="w-7 text-[10px] tabular-nums text-background/40">{String(i + 1).padStart(2, '0')}</span>
                      <span className="font-display text-2xl transition-transform duration-500 group-hover:translate-x-2 md:text-[1.75rem]">{c.title}</span>
                      <span className="ml-auto hidden text-xs text-background/45 md:inline">{c.subtitle}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="hidden md:block">
            <div className="sticky top-32">
              {hoverProduct && (
                <div key={hoverProduct.id} className="fade-in">
                  <div className="shimmer aspect-[4/5] border border-white/10"><JewelArt kind={hoverProduct.imageKind} finish={hoverProduct.finish} tone="dark" variant={hover} /></div>
                  <p className="eyebrow mt-4 text-background/50">{collections[hover]?.title} · Study</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stack studio teaser */}
      <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10">
        <div className="grid items-end gap-12 md:grid-cols-12">
          <div className="reveal md:col-span-5">
            <p className="eyebrow text-muted-foreground">Stack Studio</p>
            <h2 className="font-display mt-4 text-5xl leading-[1] md:text-7xl">Choose three.<br /><em>See them together.</em></h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              Compose a trio, watch the total update as you go, and save the stack on this device. A preview stack saving is shown; final pricing is still being confirmed.
            </p>
            <Link href="/stack-studio" className="btn-ink mt-10" data-testid="link-stack-teaser">Open the studio</Link>
          </div>
          <div className="reveal grid grid-cols-3 gap-3 md:col-span-6 md:col-start-7">
            {[['hoops', 'Gold tone'], ['pearl', 'Silver tone'], ['ring', 'Gold tone']].map(([k, f], i) => (
              <div key={k} className="group" style={{ marginTop: `${i * 40}px` }}>
                <div className="shimmer aspect-[4/5] border hairline"><div className="lift h-full"><JewelArt kind={k} finish={f} variant={i} /></div></div>
                <p className="eyebrow mt-2 text-[9px] text-muted-foreground">{String(i + 1).padStart(2, '0')} / 03</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Journal */}
      <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10">
        <div className="reveal mb-12 flex items-end justify-between border-b hairline pb-6">
          <h2 className="font-display text-5xl md:text-6xl">From the journal</h2>
          <Link href="/journal" className="link-underline eyebrow pb-1" data-testid="link-journal-all">All notes</Link>
        </div>
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]">
          {articles.slice(0, 3).map((a, i) => (
            <Link key={a.slug} href={`/journal/${a.slug}`} className="group reveal block" style={{ transitionDelay: `${i * 80}ms` }} data-testid={`link-article-${a.slug}`}>
              <div className={`shimmer border hairline ${i === 0 ? 'aspect-[4/5]' : 'aspect-square'}`}><div className="lift h-full"><JewelArt kind={a.kind} finish={a.finish} tone={i === 1 ? 'dark' : 'light'} variant={i} /></div></div>
              <p className="eyebrow mt-5 text-muted-foreground">{a.kicker}</p>
              <h3 className="font-display mt-2 text-3xl leading-tight">{a.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{a.dek}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Why choose us */}
      <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10" data-testid="section-why">
        <div className="reveal grid gap-10 border-t-2 border-[var(--maroon)] pt-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-[var(--maroon)]">Why choose us</p>
            <h2 className="font-display mt-4 text-5xl leading-[1] md:text-6xl">Four honest<br /><em>reasons.</em></h2>
          </div>
          <ol className="grid gap-px bg-[var(--hair)] md:col-span-8 md:grid-cols-2">
            {[
              ['A small, edited line', 'Hoops, pearl-inspired pieces, pendants, studs and rings, chosen to work together rather than fill a catalogue.', '/collections/all'],
              ['Stack Studio', 'Pick any three pieces, see them side by side and watch the total update before you decide.', '/stack-studio'],
              ['Your bag and wishlist, kept', 'Saved pieces and your bag stay on this device, so you can return and pick up where you left off.', '/wishlist'],
              ['Plain information', 'Sample prices are labelled as samples, and details we have not confirmed say so on every product page.', '/pages/proof'],
            ].map(([t, b, h], i) => (
              <li key={t} className="bg-background p-7">
                <span className="font-display text-3xl italic text-[var(--maroon)]">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="font-display mt-3 text-2xl">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b}</p>
                <Link href={h} className="link-underline eyebrow mt-5 inline-block pb-1 text-[9.5px]" data-testid={`link-why-${i}`}>Explore</Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Honesty + newsletter */}
      <section className="mx-auto mt-36 grid max-w-[1440px] gap-px border-y hairline bg-[var(--hair)] md:grid-cols-2">
        <div className="reveal bg-background px-5 py-16 md:px-12">
          <p className="eyebrow text-muted-foreground">In good faith</p>
          <p className="font-display mt-5 text-3xl leading-snug md:text-4xl">This is a preview. Prices are samples, one photograph is the owner's own and every other image is an illustrative study, and checkout opens once payments are ready.</p>
          <Link href="/pages/proof" className="link-underline eyebrow mt-8 inline-block pb-1" data-testid="link-proof">What we will verify</Link>
        </div>
        <div className="reveal bg-background px-5 py-16 md:px-12">
          <p className="eyebrow text-muted-foreground">First to know</p>
          <p className="font-display mt-5 text-3xl md:text-4xl">Hear when the atelier opens.</p>
          <div className="mt-8 max-w-md"><Newsletter /></div>
        </div>
      </section>
    </div>
  );
}
