import { useMemo } from 'react';
import { Link } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { useGetCatalogue, type Product, type ProductImage } from '@workspace/api-client-react';
import { HeroStudy } from '@/components/hero-study';
import { ProductCarousel } from '@/components/product-carousel';
import { Photo } from '@/components/product-media';
import { GridSkeleton, LoadError, ProductCard } from '@/components/product-card';
import { Newsletter } from '@/components/shell';
import { useReveal, useSeo } from '@/lib/site';
import { hasPhotos, imagesOf } from '@/lib/media';

type Pick = { img: ProductImage; p: Product };

export default function Home() {
  const { data, isLoading, isError, refetch } = useGetCatalogue();
  const ref = useReveal<HTMLDivElement>([data]);
  const products = data?.products ?? [];
  const curatedBestSellers = products.filter((p) => p.collections.includes('bestsellers')).slice(0, 8);
  const newArrivals = products.filter((p) => p.collections.includes('new-in')).slice(0, 8);
  const categories = useMemo(() => {
    const types = Array.from(new Set(products.map((p) => p.type))).sort((a, b) => a.localeCompare(b));
    return types.flatMap((type) => {
      const product = products.find((p) => p.type === type && hasPhotos(p));
      if (!product) return [];
      const handle = type.toLowerCase().includes('bracelet') ? 'bracelets' : type.toLowerCase().replace(/s$/, '');
      return [{
        type,
        label: type.toLowerCase().includes('bracelet') ? 'Bracelets & Bangles' : type,
        handle,
        image: imagesOf(product)[0],
        count: products.filter((p) => p.type === type).length,
      }];
    });
  }, [data]);
  // Use owner-supplied catalogue images for every editorial image on the homepage.
  const plan = useMemo(() => {
    const photo = products.filter((p) => hasPhotos(p));
    const featured = [...photo, ...products.filter((p) => !hasPhotos(p))].slice(0, 8);
    const used = new Set(featured.filter(hasPhotos).map((p) => imagesOf(p)[0].id));
    const secondary: Pick[] = [];
    const spare: Pick[] = [];
    photo.forEach((p) => imagesOf(p).forEach((img, i) => {
      if (used.has(img.id)) return;
      (i > 0 ? secondary : spare).push({ img, p });
    }));
    const pool = [...secondary, ...spare];
    const take = (n: number) => pool.splice(0, n);
    return {
      featured,
      atelier: take(1)[0],
      strip: take(3),
      stack: take(3),
      explore: products.filter((p) => !featured.some((f) => f.id === p.id)).slice(0, 4),
    };
  }, [data]);
  const { featured } = plan;
  useSeo(
    'Artificial jewellery for women',
    'Explore imitation jewellery and fashion jewellery for women, including statement earrings, necklaces, bracelets and bangles from the Dazzling Darlings catalogue.',
    { indexable: products.length > 0 && products.some((p) => !p.isSample) },
  );

  return (
    <div ref={ref}>
      <HeroStudy />

      {/* Marquee */}
      <div className="street-marquee overflow-hidden py-4" aria-hidden>
        <div className="marquee-track flex w-max gap-12 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-12">
              {['Cuffs', 'Bangles', 'Statement earrings', 'Huggies', 'Bracelets', 'Studs', 'Silver tone', 'Gold tone', 'Stacks of three'].map((w) => (
                <span key={w} className="font-funk text-3xl tracking-wide">{w} <span className="mx-6 text-white">/</span></span>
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
            <h2 className="font-serif mt-4 text-6xl font-bold leading-[.92] text-[var(--maroon)] md:text-8xl">The First <em className="hl-wine">Edit</em></h2>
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
            We think fine taste should not require a fine-jewellery budget. So we edit hard, keep the line small, and design every piece to be worn <em className="not-italic">more than once.</em>
          </p>
          <Link href="/pages/about" className="link-underline eyebrow mt-10 inline-block pb-1" data-testid="link-about">Read our story</Link>
        </div>
      </section>

      <section className="mx-auto mt-32 max-w-[1440px] px-5 md:px-10" aria-labelledby="best-sellers-title">
        <div className="reveal mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-muted-foreground">Chosen for the edit</p>
            <h2 id="best-sellers-title" className="font-serif mt-3 text-5xl font-bold leading-none md:text-7xl">Best Sellers</h2>
          </div>
          <Link href="/collections/bestsellers" className="link-underline eyebrow pb-1" data-testid="link-best-sellers-all">View all</Link>
        </div>
        {isLoading ? <GridSkeleton n={4} /> : isError ? <LoadError onRetry={() => refetch()} /> : curatedBestSellers.length === 0 ? (
          <p className="border-t hairline py-8 text-sm text-muted-foreground">The atelier has not curated this edit yet.</p>
        ) : (
          <ProductCarousel label="Best sellers">
            {curatedBestSellers.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
          </ProductCarousel>
        )}
      </section>

      <section className="mx-auto mt-32 max-w-[1440px] px-5 md:px-10" aria-labelledby="new-arrivals-title">
        <div className="reveal mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-muted-foreground">Recently added to the edit</p>
            <h2 id="new-arrivals-title" className="font-serif mt-3 text-5xl font-bold leading-none md:text-7xl">New Arrivals</h2>
          </div>
          <Link href="/collections/new-in" className="link-underline eyebrow pb-1" data-testid="link-new-arrivals-all">View all</Link>
        </div>
        {isLoading ? <GridSkeleton n={4} /> : isError ? <LoadError onRetry={() => refetch()} /> : newArrivals.length === 0 ? (
          <p className="border-t hairline py-8 text-sm text-muted-foreground">There are no pieces in the new-in edit yet.</p>
        ) : (
          <ProductCarousel label="New arrivals">
            {newArrivals.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
          </ProductCarousel>
        )}
      </section>

      <section className="mx-auto mt-32 max-w-[1440px] px-5 md:px-10" aria-labelledby="category-title">
        <div className="reveal mb-10 flex items-end justify-between gap-6 border-b hairline pb-6">
          <div>
            <p className="eyebrow text-muted-foreground">Find your kind of detail</p>
            <h2 id="category-title" className="font-serif mt-3 text-5xl font-bold leading-none md:text-7xl">Shop by Category</h2>
          </div>
          <Link href="/collections/all" className="link-underline eyebrow pb-1" data-testid="link-category-all">All pieces</Link>
        </div>
        {isLoading ? <GridSkeleton n={4} /> : isError ? <LoadError onRetry={() => refetch()} /> : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {categories.map((category, i) => (
              <Link
                key={category.type}
                href={`/collections/${category.handle}`}
                className="category-card group reveal block"
                style={{ transitionDelay: `${i * 70}ms` }}
                data-testid={`link-category-${category.handle}`}
              >
                <div className="category-card-media shimmer relative aspect-[4/5] overflow-hidden">
                  <div className="lift h-full"><Photo img={category.image} /></div>
                  <span className="category-count eyebrow absolute bottom-3 left-3 px-2 py-1">{category.count} pieces</span>
                  <span className="category-arrow absolute bottom-3 right-3 grid h-10 w-10 place-items-center"><ArrowRight className="h-4 w-4" /></span>
                </div>
                <h3 className="product-title mt-4 text-2xl font-bold leading-tight md:text-3xl">{category.label}</h3>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Editorial strip: album photographs */}
      {plan.strip.length > 0 && (
        <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10" data-testid="section-worn">
          <div className="reveal mb-12 flex items-end justify-between gap-6 border-b hairline pb-6">
            <h2 className="font-funk text-6xl leading-[1] md:text-8xl">As <em className="hl-ink">worn.</em></h2>
            <p className="eyebrow max-w-[16rem] text-right text-[9.5px] text-muted-foreground">Owner photographs, from each piece's album</p>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-12 md:gap-6">
            {plan.strip.map((x, i) => (
              <Link key={x.img.id} href={`/products/${x.p.handle}`} className={`group reveal block ${['col-span-2 md:col-span-6', 'md:col-span-3 md:mt-24', 'md:col-span-3 md:mt-48'][i]}`} style={{ transitionDelay: `${i * 90}ms` }} data-testid={`link-worn-${x.p.handle}`}>
                <div className={`shimmer photo-frame overflow-hidden ${i === 0 ? 'aspect-[4/5]' : 'aspect-[3/4]'}`}><div className="lift h-full"><Photo img={x.img} /></div></div>
                <div className="mt-3 flex items-baseline justify-between gap-3">
                  <p className="product-title text-lg font-semibold">{x.p.name}</p>
                  <span className="eyebrow text-[8.5px] text-muted-foreground">{x.img.label}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Stack studio teaser */}
      <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10">
        <div className="grid items-end gap-12 md:grid-cols-12">
          <div className="reveal md:col-span-5">
            <p className="eyebrow text-muted-foreground">Stack Studio</p>
            <h2 className="font-funk mt-4 text-6xl leading-[.95] md:text-8xl">Choose three.<br /><em className="hl-ink">See them together.</em></h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">
              Compose a trio, watch the total update as you go, and save the stack on this device.
            </p>
            <Link href="/stack-studio" className="btn-ink mt-10" data-testid="link-stack-teaser">Open the studio</Link>
          </div>
          <div className="reveal grid grid-cols-3 gap-3 md:col-span-6 md:col-start-7">
            {plan.stack.map((x, i) => (
              <Link key={x.img.id} href={`/products/${x.p.handle}`} className="group block" style={{ marginTop: `${i * 40}px` }} data-testid={`link-stack-photo-${i}`}>
                <div className="shimmer photo-frame aspect-[4/5] overflow-hidden"><div className="lift h-full"><Photo img={x.img} /></div></div>
                <p className="eyebrow mt-2 text-[9px] text-muted-foreground">{String(i + 1).padStart(2, '0')} / 03 · <span className="product-title">{x.p.name}</span></p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="explore-editorial mt-36" data-testid="section-explore-collection">
        <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
          <div className="reveal mb-12 flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-4 text-muted-foreground">Discover every detail</p>
              <h2 className="font-serif text-5xl font-bold leading-[.95] md:text-7xl">Explore Our Collection</h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Browse the catalogue of fashion jewellery for women, with search, category, finish, price and sorting filters.
              </p>
            </div>
            <Link href="/collections/all" className="btn-ink hidden shrink-0 md:inline-flex" data-testid="link-explore-all">Explore all pieces <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {isLoading ? <GridSkeleton n={4} /> : isError ? <LoadError onRetry={() => refetch()} /> : plan.explore.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
                {plan.explore.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
              </div>
              <Link href="/collections/all" className="btn-ink mt-10 w-full md:hidden" data-testid="link-explore-all-mobile">Explore all pieces <ArrowRight className="h-4 w-4" /></Link>
            </>
          ) : (
            <p className="border-t hairline py-8 text-sm text-muted-foreground">The complete catalogue is being arranged.</p>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto mt-24 w-full max-w-[1440px] border-t hairline px-5 py-20 md:px-10 md:py-28">
        <div className="reveal mx-auto max-w-xl">
          <p className="eyebrow text-muted-foreground">First to know</p>
          <p className="font-display mt-5 text-3xl md:text-4xl">Hear when the atelier opens.</p>
          <div className="mt-8 max-w-md"><Newsletter /></div>
        </div>
      </section>
    </div>
  );
}
