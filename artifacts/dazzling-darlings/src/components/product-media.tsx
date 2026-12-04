import type { Product, ProductImage } from '@workspace/api-client-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { canonicalProductHandle } from '@/lib/product-aliases';
import { useGetCatalogue } from '@workspace/api-client-react';
import { JewelArt } from '@/components/jewel-art';
import { imagesOf, mediaUrl } from '@/lib/media';

export function Photo({ img, eager = false, className = '', fit = 'cover', position }: { img: ProductImage; eager?: boolean; className?: string; fit?: 'cover' | 'contain'; position?: string }) {
  return (
    <picture className={`block h-full w-full ${fit === 'contain' ? 'bg-white' : ''}`}>
      <source srcSet={mediaUrl(img.avif)} type="image/avif" />
      <img
        src={mediaUrl(img.webp)}
        alt={img.alt}
        width={img.width}
        height={img.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        style={position ? { objectPosition: position } : undefined}
        className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'} ${className}`}
        data-testid={`img-${img.id}`}
      />
    </picture>
  );
}

type MediaProduct = Pick<Product, 'imageKind' | 'finish' | 'name'> & { images?: ProductImage[]; id?: number };

export function useProductGallery(p?: Pick<Product, 'images'> | null) {
  const images = imagesOf(p).slice(0, 3);
  const imageKey = images.map((image) => image.id).join('|');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [imageKey]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener?.('change', update);
    return () => query.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || images.length < 2) return;
    if (!('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [imageKey, images.length]);

  useEffect(() => {
    if (images.length < 2 || !isVisible || isPaused || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveIndex((current) => (current + 1) % images.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [images.length, isVisible, isPaused, reducedMotion]);

  const goTo = useCallback((index: number) => {
    if (!images.length) return;
    setActiveIndex(Math.max(0, Math.min(index, images.length - 1)));
  }, [images.length]);
  const previous = useCallback(() => {
    if (images.length > 1) setActiveIndex((current) => (current - 1 + images.length) % images.length);
  }, [images.length]);
  const next = useCallback(() => {
    if (images.length > 1) setActiveIndex((current) => (current + 1) % images.length);
  }, [images.length]);

  return {
    images,
    activeIndex: Math.min(activeIndex, Math.max(0, images.length - 1)),
    goTo,
    previous,
    next,
    containerRef,
    reducedMotion,
    onMouseEnter: () => setIsPaused(true),
    onMouseLeave: () => setIsPaused(false),
    onFocusCapture: () => setIsPaused(true),
    onBlurCapture: (event: React.FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsPaused(false);
    },
  };
}

type ProductGalleryController = ReturnType<typeof useProductGallery>;

export function ProductGalleryView({
  p,
  gallery,
  eager = false,
  tone = 'light',
  variant,
  className = '',
  linkTo,
}: {
  p: MediaProduct;
  gallery: ProductGalleryController;
  eager?: boolean;
  tone?: 'light' | 'dark';
  variant?: number;
  className?: string;
  linkTo?: string;
}) {
  const slides = gallery.images.length ? (
    <div className="h-full w-full overflow-hidden">
      <div
        className="flex h-full w-full"
        style={{
          transform: `translate3d(-${gallery.activeIndex * 100}%, 0, 0)`,
          transition: gallery.reducedMotion ? 'none' : 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform',
        }}
      >
        {gallery.images.map((image, index) => (
          <div key={image.id} aria-hidden={index !== gallery.activeIndex} className="h-full w-full shrink-0">
            <Photo img={image} eager={eager && index === 0} fit="contain" />
          </div>
        ))}
      </div>
    </div>
  ) : (
    <ProductMedia p={p} tone={tone} variant={variant} />
  );

  return (
    <div
      ref={gallery.containerRef}
      className={`relative isolate h-full w-full overflow-hidden ${className}`}
      role={gallery.images.length > 1 ? 'group' : undefined}
      aria-roledescription={gallery.images.length > 1 ? 'carousel' : undefined}
      aria-label={gallery.images.length > 1 ? `Photos of ${p.name}` : undefined}
      onMouseEnter={gallery.onMouseEnter}
      onMouseLeave={gallery.onMouseLeave}
      onFocusCapture={gallery.onFocusCapture}
      onBlurCapture={gallery.onBlurCapture}
    >
      {linkTo ? <Link href={linkTo} className="block h-full w-full">{slides}</Link> : slides}
      {gallery.images.length > 1 && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-between px-2">
            <button
              type="button"
              onClick={gallery.previous}
              aria-label={`Previous photo of ${p.name}`}
              className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full bg-[#0A0A0A]/90 text-white shadow-sm transition-colors hover:bg-[#C8102E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-10 md:w-10"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={gallery.next}
              aria-label={`Next photo of ${p.name}`}
              className="pointer-events-auto grid h-9 w-9 place-items-center rounded-full bg-[#0A0A0A]/90 text-white shadow-sm transition-colors hover:bg-[#C8102E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:h-10 md:w-10"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            Photo {gallery.activeIndex + 1} of {gallery.images.length}
          </span>
        </>
      )}
    </div>
  );
}

/** Shared catalogue media: real photograph when the API provides one, otherwise an illustrative study. */
export function ProductMedia({ p, index = 0, eager, tone = 'light', variant, className }: { p: MediaProduct; index?: number; eager?: boolean; tone?: 'light' | 'dark'; variant?: number; className?: string }) {
  const imgs = imagesOf(p);
  const img = imgs[Math.min(index, imgs.length - 1)];
  if (img) return <Photo img={img} eager={eager} fit="contain" className={className} />;
  return <JewelArt kind={p.imageKind} finish={p.finish} tone={tone} variant={variant ?? p.id ?? 0} label={`Illustrative study of ${p.name}`} />;
}

/** For stored lines (cart) that only keep a handle: look the photos up in the catalogue. */
export function HandleMedia({ handle, imageKind, finish, name }: { handle: string; imageKind: string; finish: string; name: string }) {
  const { data } = useGetCatalogue();
  const p = data?.products.find((x) => x.handle === canonicalProductHandle(handle));
  return <ProductMedia p={p ?? { imageKind, finish, name }} />;
}
