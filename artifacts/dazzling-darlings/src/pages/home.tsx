import { useMemo, useState } from 'react';
import { Link } from 'wouter';
import { useGetCatalogue, type Product, type ProductImage } from '@workspace/api-client-react';
import { HeroStudy } from '@/components/hero-study';
import { ProductCarousel } from '@/components/product-carousel';
import { Photo } from '@/components/product-media';
import { GridSkeleton, LoadError, ProductCard } from '@/components/product-card';
import { Newsletter } from '@/components/shell';
import { articles } from '@/lib/content';
import { useReveal, useSeo } from '@/lib/site';
import { hasPhotos, imagesOf } from '@/lib/media';

type Pick = { img: ProductImage; p: Product };

export default function Home() {
  useSeo('Statement jewellery', 'Dazzling Darlings: statement cuffs, bangles and earrings, photographed by the atelier. Preview collection with sample prices.');
  const { data, isLoading, isError, refetch } = useGetCatalogue();
  const ref = useReveal<HTMLDivElement>([data]);
  const [hover, setHover] = useState(0);
  const collections = data?.collections ?? [];
  // Every photo on this page is used once: featured primaries first, then distinct album photos for editorial sections.
  const plan = useMemo(() => {
    const all = data?.products ?? [];
    const photo = all.filter((p) => hasPhotos(p));
    const featured = [...photo, ...all.filter((p) => !hasPhotos(p))].slice(0, 8);
    const used = new Set(featured.filter(hasPhotos).map((p) => imagesOf(p)[0].id));
    const secondary: Pick[] = [];
    const spare: Pick[] = [];
    photo.forEach((p) => imagesOf(p).forEach((img, i) => {
      if (used.has(img.id)) return;
      (i > 0 ? secondary : spare).push({ img, p });
    }));
    const pool = [...secondary, ...spare];
    const take = (n: number) => pool.splice(0, n);
    return { featured, atelier: take(1)[0], strip: take(3), stack: take(3), rest: pool };
  }, [data]);
  const { featured } = plan;
  const hoverPick: Pick | undefined = useMemo(() => {
    const c = collections[hover];
    return plan.rest.find((x) => c && x.p.collections.includes(c.handle)) ?? plan.rest[hover % (plan.rest.length || 1)];
  }, [collections, hover, plan]);

  return (
    <div ref={ref}>
      <HeroStudy />

      {/* Marquee */}
      <div className="street-marquee overflow-hidden py-4" aria-hidden>
        <div className="marquee-track flex w-max gap-12 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-12">
              {['Cuffs', 'Bangles', 'Statement earrings', 'Huggies', 'Bracelets', 'Studs', 'Silver tone', 'Gold tone', 'Stacks of three'].map((w) => (
                <span key={w} className="font-funk text-3xl tracking-wide">{w} <span className="mx-6 text-[var(--red)]">/</span></span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Featured */}
      <section className="mx-auto max-w-[1440px] px-5 pt-28 md:px-10">
        <div className="reveal mb-14 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-muted-foreground">Photographed by the atelier</p>
            <h2 className="font-funk mt-4 text-6xl md:text-8xl">The first <em className="hl-red">edit</em></h2>
          </div>
          <Link href="/collections/all" className="link-underline eyebrow hidden pb-1 md:inline" data-testid="link-featured-all">View all</Link>
        </div>
        {isLoading ? <GridSkeleton /> : isError ? <LoadError onRetry={() => refetch()} /> : featured.length === 0 ? (
          <p className="font-display text-3xl text-muted-foreground">The edit is being arranged. Please return shortly.</p>
        ) : (
          <ProductCarousel>
            {featured.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
          </ProductCarousel>
        )}
      </section>

      {/* Atelier statement */}
      <section className="mx-auto mt-36 grid max-w-[1440px] items-center gap-12 px-5 md:grid-cols-12 md:px-10">
        <div className="reveal md:col-span-5">
          {plan.atelier ? (
            <Link href={`/products/${plan.atelier.p.handle}`} className="group block" data-testid="link-atelier-photo">
              <div className="shimmer photo-frame clip-diag aspect-[4/5] overflow-hidden"><div className="lift h-full"><Photo img={plan.atelier.img} /></div></div>
              <p className="eyebrow mt-3 text-[9px] text-muted-foreground">{plan.atelier.p.name} · {plan.atelier.img.label}</p>
            </Link>
          ) : <div className="skeleton aspect-[4/5]" />}
        </div>
        <div className="reveal md:col-span-6 md:col-start-7">
          <p className="eyebrow text-muted-foreground">The atelier</p>
          <p className="font-display mt-6 text-3xl font-semibold leading-[1.12] md:text-[2.9rem]">
            We think fine taste should not require a fine-jewellery budget. So we edit hard, keep the line small, and design every piece to be worn <em>more than once.</em>
          </p>
          <Link href="/pages/about" className="link-underline eyebrow mt-10 inline-block pb-1" data-testid="link-about">Read our story</Link>
        </div>
      </section>

      {/* Editorial strip: album photographs */}
      {plan.strip.length > 0 && (
        <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10" data-testid="section-worn">
          <div className="reveal mb-12 flex items-end justify-between gap-6 border-b hairline pb-6">
            <h2 className="font-funk text-6xl leading-[1] md:text-8xl">As <em className="hl-red">worn.</em></h2>
            <p className="eyebrow max-w-[16rem] text-right text-[9.5px] text-muted-foreground">Owner photographs, from each piece's album</p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-12 md:gap-6">
            {plan.strip.map((x, i) => (
              <Link key={x.img.id} href={`/products/${x.p.handle}`} className={`group reveal block ${['col-span-2 md:col-span-6', 'md:col-span-3 md:mt-24', 'md:col-span-3 md:mt-48'][i]}`} style={{ transitionDelay: `${i * 90}ms` }} data-testid={`link-worn-${x.p.handle}`}>
                <div className={`shimmer photo-frame overflow-hidden ${i === 0 ? 'aspect-[4/5]' : 'aspect-[3/4]'}`}><div className="lift h-full"><Photo img={x.img} /></div></div>
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <p className="text-lg font-semibold">{x.p.name}</p>
                  <span className="eyebrow text-[8.5px] text-muted-foreground">{x.img.label}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Collection index */}
      <section className="on-dark bg-ink mt-36">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 md:grid-cols-[1fr_1fr] md:px-10">
          <div>
            <p className="eyebrow text-background/50">Index of edits</p>
            <h2 className="font-funk mt-4 text-6xl md:text-7xl">Every collection</h2>
            {isLoading ? (
              <div className="mt-10 space-y-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-8 w-2/3 bg-white/5" />)}</div>
            ) : (
              <ol className="mt-10">
                {collections.map((c, i) => (
                  <li key={c.handle} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)}>
                    <Link href={`/collections/${c.handle}`} className="idx-row group flex items-baseline gap-5 border-b border-white/10 py-3.5" data-testid={`link-collection-${c.handle}`}>
                      <span className="w-7 text-[10px] tabular-nums text-background/40">{String(i + 1).padStart(2, '0')}</span>
                      <span className="font-display text-2xl font-semibold transition-transform duration-500 group-hover:translate-x-2 md:text-[1.75rem]">{c.title}</span>
                      <span className="ml-auto hidden text-xs text-background/45 md:inline">{c.subtitle}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="hidden md:block">
            <div className="sticky top-32">
              {hoverPick ? (
                <div key={hoverPick.img.id} className="fade-in">
                  <div className="clip-diag aspect-[4/5] overflow-hidden bg-white/5"><Photo img={hoverPick.img} /></div>
                  <p className="eyebrow mt-4 text-background/50">{hoverPick.p.name} · Owner photograph</p>
                </div>
              ) : (
                <div className="grid aspect-[4/5] place-items-center border border-white/10"><p className="font-display text-4xl italic text-background/40">{collections[hover]?.title}</p></div>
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
            <h2 className="font-funk mt-4 text-6xl leading-[.95] md:text-8xl">Choose three.<br /><em className="hl-red">See them together.</em></h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              Compose a trio, watch the total update as you go, and save the stack on this device. A preview stack saving is shown; final pricing is still being confirmed.
            </p>
            <Link href="/stack-studio" className="btn-ink mt-10" data-testid="link-stack-teaser">Open the studio</Link>
          </div>
          <div className="reveal grid grid-cols-3 gap-3 md:col-span-6 md:col-start-7">
            {plan.stack.map((x, i) => (
              <Link key={x.img.id} href={`/products/${x.p.handle}`} className="group block" style={{ marginTop: `${i * 40}px` }} data-testid={`link-stack-photo-${i}`}>
                <div className="shimmer photo-frame aspect-[4/5] overflow-hidden"><div className="lift h-full"><Photo img={x.img} /></div></div>
                <p className="eyebrow mt-2 text-[9px] text-muted-foreground">{String(i + 1).padStart(2, '0')} / 03 · {x.p.name}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Journal */}
      <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10">
        <div className="reveal mb-12 flex items-end justify-between border-b hairline pb-6">
          <h2 className="font-funk text-6xl md:text-7xl">From the journal</h2>
          <Link href="/journal" className="link-underline eyebrow pb-1" data-testid="link-journal-all">All notes</Link>
        </div>
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]">
          {articles.slice(0, 3).map((a, i) => (
            <Link key={a.slug} href={`/journal/${a.slug}`} className="group reveal block" style={{ transitionDelay: `${i * 80}ms` }} data-testid={`link-article-${a.slug}`}>
              <div className={`flex aspect-[5/3] flex-col justify-between p-6 transition-colors duration-500 ${i === 0 ? 'bg-ink' : 'border hairline group-hover:border-foreground'}`}>
                <span className={`font-funk text-7xl ${i === 0 ? 'text-[var(--red)]' : 'text-[var(--ink)]'}`}>{String(i + 1).padStart(2, '0')}</span>
                <span className={`eyebrow text-[9px] ${i === 0 ? 'text-white/60' : 'text-muted-foreground'}`}>Journal note</span>
              </div>
              <p className="eyebrow mt-5 text-muted-foreground">{a.kicker}</p>
              <h3 className="font-display mt-2 text-2xl font-semibold leading-tight">{a.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{a.dek}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Why choose us */}
      <section className="why-red on-dark mt-36" data-testid="section-why"><div className="mx-auto max-w-[1440px] px-5 py-24 md:px-10">
        <div className="reveal grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-white/80">Why choose us</p>
            <h2 className="font-funk mt-4 text-7xl leading-[.9] md:text-8xl">Five honest<br /><em className="not-italic text-[var(--ink)]">reasons.</em></h2>
          </div>
          <ol className="grid gap-px bg-white/25 md:col-span-8 md:grid-cols-2 [&>li:first-child]:md:col-span-2">
            {[
              ['Photographed, not imagined', 'Every piece with a photo is shown in the owner\'s own pictures, with every angle in its album. Pieces still awaiting photography are marked as concept studies.', '/collections/all'],
              ['Statement, edited', 'Cuffs, bangles and earrings chosen to work together with a black dress or a white shirt, rather than to fill a catalogue.', '/collections/all'],
              ['Stack Studio', 'Pick any three pieces, see them side by side and watch the total update before you decide.', '/stack-studio'],
              ['Your bag and wishlist, kept', 'Saved pieces and your bag stay on this device, so you can return and pick up where you left off.', '/wishlist'],
              ['Plain information', 'Sample prices are labelled as samples, and details we have not confirmed say so on every product page.', '/pages/proof'],
            ].map(([t, b, h], i) => (
              <li key={t} className="why-item p-7 md:p-9">
                <span className="font-funk block text-7xl leading-none text-white md:text-8xl">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="font-lilita mt-3 text-2xl text-white">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/85">{b}</p>
                <Link href={h} className="link-underline eyebrow mt-5 inline-block pb-1 text-[9.5px] text-white" data-testid={`link-why-${i}`}>Explore</Link>
              </li>
            ))}
          </ol>
        </div>
      </div></section>

      {/* Honesty + newsletter */}
      <section className="mx-auto grid max-w-[1440px] gap-px border-b hairline bg-[var(--hair)] md:grid-cols-2">
        <div className="reveal bg-background px-5 py-16 md:px-12">
          <p className="eyebrow text-muted-foreground">In good faith</p>
          <p className="font-display mt-5 text-3xl leading-snug md:text-4xl">This is a preview. Prices are samples, catalogue photographs are owner-supplied, the opening campaign is AI-generated imagery, and checkout opens once payments are ready.</p>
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
