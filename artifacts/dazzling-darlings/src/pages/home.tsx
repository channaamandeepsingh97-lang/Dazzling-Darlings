import { useMemo } from 'react';
import { Link } from 'wouter';
import { ArrowRight } from 'lucide-react';
import { useGetApprovedReviews, useGetCatalogue, type ApprovedReview, type Product, type ProductImage } from '@workspace/api-client-react';
import { HeroStudy } from '@/components/hero-study';
import { ProductCarousel } from '@/components/product-carousel';
import { Photo } from '@/components/product-media';
import { GridSkeleton, LoadError, ProductCard } from '@/components/product-card';
import { ReviewsSection } from '@/components/reviews';
import { Newsletter } from '@/components/shell';
import { useReveal, useSeo } from '@/lib/site';
import { hasPhotos, imagesOf } from '@/lib/media';
import { categoryImageChoices } from '@/config/category-images';

type Pick = { img: ProductImage; p: Product };

export default function Home() {
  const { data, isLoading, isError, refetch } = useGetCatalogue();
  const reviewQuery = useGetApprovedReviews();
  const ref = useReveal<HTMLDivElement>([data]);
  const products = data?.products ?? [];
  const curatedBestSellers = products.filter((p) => p.collections.includes('bestsellers')).slice(0, 8);
  const categoryTiles = useMemo(() => categoryImageChoices.map((choice) => {
    const product = choice.productHandle
      ? products.find((item) => item.handle === choice.productHandle)
      : products.find((item) => imagesOf(item).some((image) => image.id === choice.imageId));
    const image = choice.imageId
      ? products.flatMap((item) => imagesOf(item)).find((item) => item.id === choice.imageId)
      : product ? imagesOf(product)[0] : undefined;
    return { ...choice, image, product };
  }), [data]);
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
      stack: take(3),
      explore: products.filter((p) => !featured.some((f) => f.id === p.id)).slice(0, 4),
    };
  }, [data]);
  const { featured } = plan;
  const approvedReviews = reviewQuery.data ?? [];
  const reviewStructuredData: (Record<string, unknown>)[] | undefined = approvedReviews.length > 0
    ? [
        {
          '@type': 'AggregateRating',
          ratingValue: (approvedReviews.reduce((sum, review) => sum + review.rating, 0) / approvedReviews.length).toFixed(1),
          reviewCount: approvedReviews.length,
          itemReviewed: { '@type': 'Organization', name: 'Dazzling Darlings' },
        },
        ...approvedReviews.map((review: ApprovedReview) => ({
          '@type': 'Review',
          name: review.title,
          reviewBody: review.reviewText,
          datePublished: review.createdAt,
          reviewRating: { '@type': 'Rating', ratingValue: review.rating, bestRating: 5, worstRating: 1 },
          author: { '@type': 'Person', name: review.name },
          itemReviewed: { '@type': 'Product', name: review.productName },
        })),
      ]
    : undefined;
  useSeo(
    'Artificial jewellery for women',
    'Explore imitation jewellery and fashion jewellery for women, including statement earrings, necklaces, bracelets and bangles from the Dazzling Darlings catalogue.',
    {
      indexable: products.length > 0 && products.every((p) => !p.isSample),
      structuredData: reviewStructuredData,
    },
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
      <section className="home-edit-section mx-auto max-w-[1440px] px-5 pt-28 md:px-10">
        <div className="reveal mb-14 flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow text-muted-foreground">Recently added to the edit</p>
            <h2 className="font-serif mt-4 text-5xl font-bold leading-[.92] md:text-8xl">NEW ARRIVALS</h2>
          </div>
        </div>
        {isLoading ? <GridSkeleton /> : isError ? <LoadError onRetry={() => refetch()} /> : featured.length === 0 ? (
          <p className="font-display text-3xl text-muted-foreground">The edit is being arranged. Please return shortly.</p>
        ) : (
          <ProductCarousel>
            {featured.map((p, i) => <ProductCard key={p.id} p={p} index={i} productBadge="NEW" />)}
          </ProductCarousel>
        )}
        <div className="mt-8 flex justify-end">
          <Link href="/collections/new-in?sort=newest" className="link-underline text-xs font-medium uppercase tracking-[.16em] text-[#6B1A33]" data-testid="link-featured-all">
            View all new arrivals <ArrowRight className="ml-2 inline h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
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
          <svg viewBox="0 0 72 72" className="my-5 h-12 w-12 text-[var(--champagne)] md:h-14 md:w-14" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true" focusable="false">
            <path d="M36 5 56 36 36 67 16 36 36 5Z" />
            <path d="M16 36h40M26 20l10 16 10-16M26 52l10-16 10 16" />
            <circle cx="36" cy="36" r="2.2" fill="currentColor" stroke="none" />
          </svg>
          <p className="atelier-copy font-display mt-6">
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

      <section className="home-category-section mx-auto mt-32 max-w-[1440px] px-5 md:px-10" aria-labelledby="category-title">
        <div className="reveal mb-8 border-b border-[rgba(107,26,51,.2)] pb-6">
          <p className="eyebrow text-muted-foreground">Explore by style</p>
          <h2 id="category-title" className="mt-3 text-5xl leading-none md:text-7xl">SHOP BY CATEGORY</h2>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6" aria-label="Loading categories">
            {[0, 1, 2, 3].map((item) => <div key={item} className="skeleton aspect-[4/5]" />)}
          </div>
        ) : isError ? (
          <LoadError onRetry={() => refetch()} />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {categoryTiles.map((category, i) => (
              <Link
                key={category.handle}
                href={`/collections/${category.handle}`}
                className="category-tile group reveal relative block overflow-hidden"
                style={{ transitionDelay: `${i * 70}ms` }}
                data-testid={`link-category-${category.handle}`}
                aria-label={`${category.label}: Shop now`}
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#e9ded0]">
                  {category.image ? (
                    <Photo img={{ ...category.image, alt: category.alt }} className="category-image" />
                  ) : category.placeholder ? (
                    <img src={`${import.meta.env.BASE_URL.replace(/\/$/, '')}${category.placeholder}`} alt={category.alt} loading="lazy" decoding="async" className="category-image h-full w-full object-cover" />
                  ) : (
                    <div className="category-image grid h-full place-items-center bg-[#e9ded0] px-4 text-center font-serif text-2xl text-[#6B1A33]" role="img" aria-label={category.alt}>{category.label}</div>
                  )}
                  <div className="category-tile-overlay absolute inset-0" aria-hidden="true" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 text-[#fffaf4] md:p-6">
                    <h3 className="category-name font-serif text-3xl leading-none md:text-4xl">{category.label}</h3>
                    <span className="mt-2 inline-flex items-center gap-1 text-[10px] uppercase tracking-[.18em]">Shop now <ArrowRight className="h-3.5 w-3.5" /></span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <ReviewsSection
        reviews={reviewQuery.data}
        products={products}
        isLoading={reviewQuery.isLoading}
        isError={reviewQuery.isError}
        onRetry={() => { void reviewQuery.refetch(); }}
      />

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
