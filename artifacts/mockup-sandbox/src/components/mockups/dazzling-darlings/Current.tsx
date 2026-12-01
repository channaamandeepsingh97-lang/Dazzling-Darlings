import { useEffect, useMemo, useRef, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Heart, Menu, Pause, Play, Search, ShoppingBag, User } from 'lucide-react';
import './_group.css';

type CatalogueImage = { id: string; webp: string; alt: string; label: string; width: number; height: number };
type Product = {
  id: number;
  handle: string;
  name: string;
  type: string;
  imageKind: string;
  finish: string;
  price: number;
  collections: string[];
  description: string;
  images: CatalogueImage[];
  isSample: true;
};
type Collection = { handle: string; title: string; subtitle: string };
type Article = { slug: string; title: string; dek: string; kicker: string; kind: 'stack' | 'pearl' | 'necklace' };
type Pick = { img: CatalogueImage; p: Product };

function Link({ href, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} href={href ?? '#'} onClick={(event) => { event.preventDefault(); onClick?.(event); }} />;
}

const campaign = [
  { id: 'campaign-model', label: 'Portrait', alt: 'Dazzling Darlings campaign portrait featuring gold statement earrings', src: '/__mockup/images/dd-campaign-hero.webp', w: 1080, h: 1350, pos: '50% 32%' },
  { id: 'campaign-ear-detail', label: 'Ear', alt: 'Close campaign crop of a statement earring', src: '/__mockup/images/dd-campaign-ear-detail.jpg', w: 900, h: 1200, pos: '52% 25%' },
  { id: 'campaign-wrist-detail', label: 'Wrist', alt: 'Close campaign crop of a cuff on the wrist', src: '/__mockup/images/dd-campaign-wrist-detail.jpg', w: 1000, h: 1000, pos: '50% 62%' },
];

const ownerProducts: Omit<Product, 'id' | 'images' | 'isSample'>[] = [
  { handle: 'the-lattice-drop-earrings', name: 'The Lattice Drop Earrings', type: 'Earrings', imageKind: 'studs', finish: 'Gold tone', price: 1190, collections: ['all', 'new-in', 'earrings'], description: 'A long drop silhouette with a repeating openwork motif and clear accents, shown in the owner-supplied product photograph.' },
  { handle: 'the-pendant-huggies', name: 'The Pendant Huggies', type: 'Earrings', imageKind: 'hoops', finish: 'Gold tone', price: 1090, collections: ['all', 'new-in', 'earrings', 'hoops-huggies', 'ear-stacks'], description: 'Small gold-tone hoops with suspended clear-accent drops. The photograph shows the shape and styling of this design.' },
  { handle: 'the-orbit-cuff', name: 'The Orbit Cuff', type: 'Bracelets', imageKind: 'bracelet', finish: 'Gold tone', price: 1290, collections: ['all', 'new-in', 'bracelets'], description: 'An open multi-row cuff silhouette with fine gold-tone bands and round clear accents. Sizing and construction details await confirmation.' },
  { handle: 'the-beaded-bracelet', name: 'The Beaded Bracelet', type: 'Bracelets', imageKind: 'bracelet', finish: 'Gold tone', price: 890, collections: ['all', 'new-in', 'bracelets', 'minimalist-jewellery', 'daily-wear-jewellery'], description: 'A line of round gold-tone beads with a clasp and extension chain. View both the isolated piece and its on-wrist styling.' },
  { handle: 'the-sculpted-silver-cuff', name: 'The Sculpted Silver-Tone Cuff', type: 'Bracelets', imageKind: 'bracelet', finish: 'Silver tone', price: 1490, collections: ['all', 'new-in', 'bracelets'], description: 'A broad silver-tone open cuff with a ribbed, sculptural surface. Silver tone describes its visible colour, not its metal composition.' },
  { handle: 'the-knot-bangle', name: 'The Knot Bangle', type: 'Bracelets', imageKind: 'bracelet', finish: 'Gold tone', price: 1290, collections: ['all', 'new-in', 'bracelets'], description: 'An intertwined knot centres a slim gold-tone bangle. The album includes a product view and an on-wrist photograph.' },
  { handle: 'the-paperclip-bracelet', name: 'The Paperclip Bracelet', type: 'Bracelets', imageKind: 'bracelet', finish: 'Gold tone', price: 990, collections: ['all', 'new-in', 'bracelets', 'minimalist-jewellery', 'daily-wear-jewellery'], description: 'An elongated link bracelet in a gold-tone finish, photographed alone and on the wrist. Final length and adjustment range await confirmation.' },
  { handle: 'the-starlight-bangle', name: 'The Starlight Bangle', type: 'Bracelets', imageKind: 'bracelet', finish: 'Gold tone', price: 1390, collections: ['all', 'new-in', 'bracelets'], description: 'A narrow gold-tone bangle with spaced clear accents and fine edge detailing. The on-wrist view offers styling context, not a size guarantee.' },
  { handle: 'the-botanical-cuff', name: 'The Botanical Cuff', type: 'Bracelets', imageKind: 'bracelet', finish: 'Gold tone', price: 1490, collections: ['all', 'new-in', 'bracelets'], description: 'An open gold-tone cuff with an engraved botanical-inspired surface. Three distinct photographs show the product, worn styling and a closer detail.' },
  { handle: 'the-motif-cuff', name: 'The Motif Cuff', type: 'Bracelets', imageKind: 'bracelet', finish: 'Gold tone', price: 1590, collections: ['all', 'new-in', 'bracelets'], description: 'A patterned open cuff with ornamental motifs and small clear accents. The paired styling photo does not confirm that two pieces are included.' },
  { handle: 'the-checker-bangle', name: 'The Checker Bangle', type: 'Bracelets', imageKind: 'bracelet', finish: 'Gold tone', price: 1390, collections: ['all', 'new-in', 'bracelets'], description: 'A gold-tone bangle with alternating polished squares and clear accents. Materials and dimensions will be published after owner confirmation.' },
  { handle: 'the-nail-bangle', name: 'The Nail Bangle', type: 'Bracelets', imageKind: 'bracelet', finish: 'Gold tone', price: 1290, collections: ['all', 'new-in', 'bracelets'], description: 'A gold-tone nail-inspired silhouette with clear detailing at the head, photographed on stone. Opening mechanism and fit await confirmation.' },
];

const photoIds: Record<string, number[]> = {
  'the-lattice-drop-earrings': [60],
  'the-pendant-huggies': [61],
  'the-orbit-cuff': [62],
  'the-beaded-bracelet': [64, 63],
  'the-sculpted-silver-cuff': [65],
  'the-knot-bangle': [67, 66],
  'the-paperclip-bracelet': [69, 68],
  'the-starlight-bangle': [71, 70],
  'the-botanical-cuff': [72, 73, 74],
  'the-motif-cuff': [76, 75, 77],
  'the-checker-bangle': [78],
  'the-nail-bangle': [79],
};
const wristPhotos = new Set([63, 66, 68, 70, 73, 77]);

const products: Product[] = ownerProducts.map((product, index) => ({
  ...product,
  id: index + 1,
  isSample: true,
  images: photoIds[product.handle].map((number, photoIndex) => {
    const id = `owner-wa${String(number).padStart(4, '0')}`;
    const label = number === 75 ? 'Paired styling' : wristPhotos.has(number) ? 'On the wrist' : photoIndex === 0 ? 'Product view' : 'Detail view';
    return {
      id,
      label,
      alt: `${product.name}: ${label.toLowerCase()}, ${product.finish.toLowerCase()} design`,
      webp: `/__mockup/images/dd-catalogue-wa${number}.jpg`,
      width: 1200,
      height: 1200,
    };
  }),
}));

const collections: Collection[] = [
  { handle: 'all', title: 'The complete edit', subtitle: 'Small details. Endless possibilities.' },
  { handle: 'new-in', title: 'New In', subtitle: 'The latest objects of affection.' },
  { handle: 'hoops-huggies', title: 'Hoops & Huggies', subtitle: 'A little curve. A lot of character.' },
  { handle: 'earrings', title: 'Earrings', subtitle: 'Frame your everyday.' },
  { handle: 'minimalist-jewellery', title: 'The Minimalist Edit', subtitle: 'Less, but considered.' },
  { handle: 'daily-wear-jewellery', title: 'Daily Wear', subtitle: 'For your own kind of everyday.' },
  { handle: 'ear-stacks', title: 'Ear Stacks', subtitle: 'Compose something personal.' },
  { handle: 'bracelets', title: 'Bracelets', subtitle: 'A beautiful turn of the wrist.' },
];

const articles: Article[] = [
  { slug: 'the-rule-of-three', kicker: 'Styling', title: 'The rule of three', dek: 'Why a stack of three pieces reads as intention rather than accident.', kind: 'stack' },
  { slug: 'pearls-after-dark', kicker: 'Notes', title: 'Pearls, after dark', dek: 'Taking the most traditional of materials somewhere less expected.', kind: 'pearl' },
  { slug: 'a-gift-that-fits', kicker: 'Gifting', title: 'A gift that fits', dek: 'Choosing jewellery for someone else, without guessing a ring size.', kind: 'necklace' },
];

function useReveal<T extends HTMLElement>(deps: unknown[] = []) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const elements = Array.from(root.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-in'));
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    }), { rootMargin: '0px 0px -8% 0px' });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

function Photo({ img, eager = false, className = '', fit = 'cover' }: { img: CatalogueImage; eager?: boolean; className?: string; fit?: 'cover' | 'contain' }) {
  return <img src={img.webp} alt={img.alt} width={img.width} height={img.height} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'} ${className}`} data-testid={`img-${img.id}`} />;
}

function HeroStudy() {
  const reduced = useReducedMotion();
  const [cut, setCut] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const running = !paused && !reduced;
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const cutDuration = cut === 0 ? 8000 : 6800;
  const lines = [
    { k: 'Cut 01 · The Gold Edit', a: 'Made to be', b: 'noticed.' },
    { k: 'Cut 02 · The ear', a: 'Styled to', b: 'be you.' },
    { k: 'Cut 03 · The wrist', a: 'Worn bold,', b: 'worn daily.' },
  ];
  const go = (nextValue: number) => {
    const next = (nextValue + campaign.length) % campaign.length;
    if (next !== cut) { setPrev(cut); setCut(next); }
  };
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => go(cut + 1), cutDuration);
    return () => window.clearTimeout(timer);
  }, [cut, running, cutDuration]);
  const line = lines[cut];
  return (
    <section className="hero-noir hero-street on-dark relative isolate overflow-hidden bg-[var(--ink)] text-[var(--paper)]" aria-roledescription="carousel" aria-label="Campaign" data-testid="section-hero">
      <div className="mx-auto grid max-w-[1440px] md:min-h-[min(92dvh,900px)] md:grid-cols-[1.08fr_0.92fr]">
        <div className="hero-stage relative aspect-[4/5] overflow-hidden md:aspect-auto" onTouchStart={(event) => { touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }} onTouchCancel={() => { touchStart.current = null; }} onTouchEnd={(event) => {
          if (touchStart.current == null) return;
          const dx = event.changedTouches[0].clientX - touchStart.current.x;
          const dy = event.changedTouches[0].clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cut + (dx < 0 ? 1 : -1));
        }}>
          {campaign.map((item, index) => (
            <figure key={item.id} className={`cut absolute inset-0 ${index === 0 ? `cut-gold-edit ${running ? '' : 'is-zoom-paused'}` : ''} ${index === cut ? 'is-on' : ''} ${index === prev && index !== cut ? 'is-prev' : ''} ${reduced || prev === null ? 'is-still' : ''}`} aria-hidden={index !== cut} role="group" aria-roledescription="slide" aria-label={`${index + 1} of 3: ${item.label}`}>
              <picture className="block h-full w-full"><img src={item.src} alt={index === cut ? item.alt : ''} width={item.w} height={item.h} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'low'} className="cut-img h-full w-full object-cover" style={{ objectPosition: item.pos }} data-testid={`img-${item.id}`} /></picture>
              {index === 0 && <>
                <p className="eyebrow pointer-events-none absolute left-6 top-6 z-10 bg-black/30 px-2 py-1 text-[8.5px] text-white">DAZZLING DARLINGS · CAMPAIGN 01</p>
                <Link href="/collections/earrings" tabIndex={index === cut ? 0 : -1} className="hero-earrings-cta absolute bottom-20 left-6 z-20" data-testid="link-hero-earrings">Shop Earrings <ArrowRight className="h-3 w-3" strokeWidth={1.5} /></Link>
              </>}
              {index === cut && cut !== 0 && !reduced && prev !== null && <span key={`edge${cut}`} className="cut-edge" aria-hidden />}
            </figure>
          ))}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[var(--ink)]/70 to-transparent" />
          <span className={`pointer-events-none absolute left-4 top-4 z-10 h-5 w-5 border-white/80 ${cut === 0 ? 'border-l border-t' : 'border-l-2 border-t-2'}`} />
          <span className={`pointer-events-none absolute right-4 top-4 z-10 h-5 w-5 border-white/80 ${cut === 0 ? 'border-r border-t' : 'border-r-2 border-t-2'}`} />
          {cut === 0 && <><span className="pointer-events-none absolute bottom-4 left-4 z-10 h-5 w-5 border-b border-l border-white/80" /><span className="pointer-events-none absolute bottom-4 right-4 z-10 h-5 w-5 border-b border-r border-white/80" /></>}
          <div className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 md:flex">
            <button type="button" onClick={() => go(cut - 1)} aria-label="Previous campaign cut" className="hero-arrow" data-testid="button-hero-prev"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" onClick={() => go(cut + 1)} aria-label="Next campaign cut" className="hero-arrow" data-testid="button-hero-next"><ChevronRight className="h-4 w-4" /></button>
          </div>
          <p className={`eyebrow absolute z-10 bg-[var(--ink)]/80 px-2 py-1 text-[8.5px] text-white/80 ${cut === 0 ? 'bottom-6 left-6 right-6 w-fit' : 'bottom-4 left-4'}`} data-testid="text-ai-note">AI campaign imagery · not catalogue photography</p>
        </div>
        <div className="hero-copy on-dark relative flex flex-col justify-between gap-10 px-5 pb-10 pt-8 md:px-12 md:pb-12 md:pt-16">
          <div className="flex items-center justify-between">
            <p className="eyebrow text-[9.5px] text-white/60">Dazzling Darlings · Campaign 01</p>
            <p className="eyebrow tabular-nums text-[9.5px] text-white/60" aria-live="polite">{String(cut + 1).padStart(2, '0')} / 03</p>
          </div>
          <div>
            <p key={`k${cut}`} className="hero-tag line-in">{line.k}</p>
            <h1 className="font-funk mt-6 text-[3.6rem] leading-[.88] md:text-[6.6rem]">
              <span className="sr-only">Made to be noticed. Styled to be you.</span>
              <span aria-hidden key={`a${cut}`} className="line-in block">{line.a}</span>
              <em aria-hidden key={`b${cut}`} className="line-in block pl-[14%] not-italic text-white" style={{ animationDelay: '140ms' }}>{line.b}</em>
            </h1>
            <p className="mt-8 max-w-sm text-[15px] leading-relaxed text-white/70">Statement cuffs, sculpted bangles and earrings with presence, chosen for women who wear their jewellery first and the outfit second.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/collections/all" className="btn-red" data-testid="link-hero-shop">Shop the edit <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} /></Link>
              <Link href="/stack-studio" className="btn-line" data-testid="link-hero-stack">Build a stack</Link>
            </div>
          </div>
          <div className="flex items-stretch gap-2">
            <ol className="grid flex-1 grid-cols-3 gap-2" aria-label="Choose campaign cut">{campaign.map((item, index) => (
              <li key={item.id}><button type="button" onClick={() => go(index)} aria-current={index === cut ? 'true' : undefined} aria-label={`Show cut ${index + 1}: ${item.label}`} className={`group w-full pt-3 text-left ${index === cut ? 'text-white' : 'text-white/55 hover:text-white/80'}`} data-testid={`button-hero-cut-${index}`}>
                <span className="relative block h-[3px] w-full overflow-hidden bg-white/20"><span key={`${cut}-${running}`} className={`absolute inset-0 origin-left bg-white ${index === cut ? '' : 'opacity-70'} ${index === cut ? (running ? 'cut-progress' : 'scale-x-100') : index < cut ? 'scale-x-100 opacity-40' : 'scale-x-0'}`} style={{ animationDuration: `${cutDuration}ms` }} /></span>
                <span className="eyebrow mt-3 block text-[9px]">{String(index + 1).padStart(2, '0')} {item.label}</span>
              </button></li>
            ))}</ol>
            <button type="button" onClick={() => setPaused((value) => !value)} disabled={reduced} aria-pressed={paused || reduced} aria-label={reduced ? 'Autoplay off (reduced motion)' : paused ? 'Play campaign' : 'Pause campaign'} className="grid h-10 w-10 shrink-0 place-items-center self-end border border-white/60 bg-white text-black transition-colors hover:border-white disabled:opacity-40" data-testid="button-hero-motion">{paused || reduced ? <Play className="h-3.5 w-3.5" strokeWidth={1.6} /> : <Pause className="h-3.5 w-3.5" strokeWidth={1.6} />}</button>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProductCard({ p, index }: { p: Product; index: number }) {
  const [wished, setWished] = useState(false);
  const image = p.images[0];
  return <article className="pcard group relative reveal" style={{ transitionDelay: `${(index % 4) * 70}ms` }} data-testid={`card-product-${p.id}`}>
    <Link href={`/products/${p.handle}`} className="block" data-testid={`link-product-${p.handle}`}>
      <div className="pcard-media shimmer relative aspect-[4/5] overflow-hidden"><div className="lift h-full w-full"><Photo img={image} fit="contain" /></div><span className="pcard-badge eyebrow absolute bottom-3 left-3 px-2 py-1 text-[8.5px]">Photograph · Sample price</span><span className="pcard-go absolute bottom-3 right-3 grid h-9 w-9 place-items-center" aria-hidden><ArrowUpRight className="h-4 w-4" strokeWidth={2} /></span></div>
      <div className="mt-4 flex items-start justify-between gap-3"><div><h3 className="pcard-name text-[1.05rem] font-semibold leading-tight">{p.name}</h3><p className="mt-1 text-[11px] uppercase tracking-[.18em] text-muted-foreground">{p.type} · {p.finish}</p></div><p className="pcard-price whitespace-nowrap px-2 py-0.5 text-sm font-semibold tabular-nums" data-testid={`text-price-${p.id}`}>₹{p.price.toLocaleString('en-IN')}</p></div>
    </Link>
    <button type="button" onClick={() => setWished((value) => !value)} aria-pressed={wished} aria-label={wished ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`} className={`pcard-wish absolute right-3 top-3 grid h-10 w-10 place-items-center ${wished ? 'is-wished' : ''}`} data-testid={`button-wish-${p.handle}`}><Heart className="h-4 w-4" strokeWidth={1.8} fill={wished ? 'currentColor' : 'none'} /></button>
  </article>;
}

function ProductCarousel({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [progress, setProgress] = useState(0);
  const sync = () => {
    const element = track.current;
    if (!element) return;
    const max = element.scrollWidth - element.clientWidth;
    setEdge({ start: element.scrollLeft < 4, end: element.scrollLeft > max - 4 });
    setProgress(max > 0 ? element.scrollLeft / max : 1);
  };
  useEffect(() => { sync(); window.addEventListener('resize', sync); return () => window.removeEventListener('resize', sync); }, []);
  const step = (direction: 1 | -1) => {
    const element = track.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>(':scope > *');
    const width = card ? card.offsetWidth + 24 : element.clientWidth * .8;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({ left: direction * width * (window.innerWidth >= 768 ? 2 : 1), behavior: reduced ? 'auto' : 'smooth' });
  };
  return <div className="pc" role="region" aria-roledescription="carousel" aria-label="Featured pieces">
    <div ref={track} onScroll={sync} className="pc-track" tabIndex={0} data-testid="carousel-featured">{children}</div>
    <div className="mt-8 flex items-center gap-5"><span className="relative block h-[3px] flex-1 bg-[var(--hair)]"><span className="absolute inset-y-0 left-0 w-full origin-left bg-[var(--ink)] transition-transform duration-300" style={{ transform: `scaleX(${Math.max(.08, progress)})` }} /></span><button type="button" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous pieces" className="pc-btn" data-testid="button-carousel-prev"><ChevronLeft className="h-4 w-4" /></button><button type="button" onClick={() => step(1)} disabled={edge.end} aria-label="Next pieces" className="pc-btn" data-testid="button-carousel-next"><ChevronRight className="h-4 w-4" /></button></div>
  </div>;
}

function JournalIllustration({ kind }: { kind: Article['kind'] }) {
  return <svg viewBox="0 0 320 192" fill="none" className="journal-art" aria-hidden="true" focusable="false">
    {kind === 'stack' && <g stroke="currentColor" strokeWidth="1.35"><ellipse cx="112" cy="101" rx="30" ry="54" transform="rotate(-26 112 101)" /><ellipse cx="160" cy="94" rx="30" ry="54" /><ellipse cx="208" cy="101" rx="30" ry="54" transform="rotate(26 208 101)" /><path d="M150 23l10-11 10 11-10 13-10-13Z" /><circle cx="160" cy="23" r="2.4" fill="currentColor" /><path d="M77 153c22 13 47 19 83 19s61-6 83-19" opacity=".48" /></g>}
    {kind === 'pearl' && <g stroke="currentColor" strokeWidth="1.35"><path d="M75 38c0 26 19 41 37 41s37-15 37-41" /><path d="M171 38c0 26 19 41 37 41s37-15 37-41" /><path d="M112 79v24m96-24v24" /><circle cx="112" cy="121" r="18" /><circle cx="208" cy="121" r="18" /><circle cx="112" cy="121" r="11" opacity=".45" /><circle cx="208" cy="121" r="11" opacity=".45" /><circle cx="75" cy="38" r="3" fill="currentColor" /><circle cx="149" cy="38" r="3" fill="currentColor" /><circle cx="171" cy="38" r="3" fill="currentColor" /><circle cx="245" cy="38" r="3" fill="currentColor" /></g>}
    {kind === 'necklace' && <g stroke="currentColor" strokeWidth="1.35"><path d="M63 31c4 57 39 99 97 119 58-20 93-62 97-119" /><path d="M80 35c10 50 37 81 80 98 43-17 70-48 80-98" opacity=".45" /><path d="M153 150v10l-13 17 20 5 20-5-13-17v-10" /><path d="m160 160 3 7 8 1-6 5 2 7-7-4-7 4 2-7-6-5 8-1 3-7Z" /><circle cx="160" cy="150" r="3" fill="currentColor" /><path d="M58 24h10m-5-5v10M252 24h10m-5-5v10" opacity=".6" /></g>}
  </svg>;
}

function Header() {
  return <header className="sticky top-0 z-40 border-b hairline bg-background/95 backdrop-blur-sm">
    <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 md:h-20 md:px-10">
      <nav className="flex items-center gap-7" aria-label="Primary">
        <button className="md:hidden" aria-label="Open menu"><Menu className="h-5 w-5" strokeWidth={1.2} /></button>
        {[['/collections/all', 'Shop all'], ['/collections/earrings', 'Earrings'], ['/collections/bracelets', 'Bracelets'], ['/stack-studio', 'Stack Studio'], ['/journal', 'Journal']].map(([href, label]) => <Link key={href} href={href} className="link-underline eyebrow hidden pb-1 text-[10px] lg:inline">{label}</Link>)}
        <Link href="/collections/all" className="eyebrow hidden text-[10px] md:inline lg:hidden">Shop</Link>
      </nav>
      <Link href="/" className="text-center leading-none" data-testid="link-home"><span className="font-display block text-[1.55rem] tracking-[.02em] md:text-[2rem]">Dazzling Darlings</span><span className="eyebrow mt-1 hidden text-[8px] text-muted-foreground md:block">Jewellery atelier · India</span></Link>
      <div className="flex items-center justify-end gap-4 md:gap-6"><button aria-label="Search" data-testid="button-search"><Search className="h-[18px] w-[18px]" strokeWidth={1.2} /></button><Link href="/account" aria-label="Account" className="hidden md:block"><User className="h-[18px] w-[18px]" strokeWidth={1.2} /></Link><Link href="/wishlist" aria-label="Wishlist" className="relative"><Heart className="h-[18px] w-[18px]" strokeWidth={1.2} /></Link><button aria-label="Open bag, 0 items" className="relative" data-testid="button-cart"><ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.2} /><span className="absolute -right-2.5 -top-1.5 text-[9px] tabular-nums">0</span></button></div>
    </div>
  </header>;
}

function Newsletter({ dark = false }: { dark?: boolean }) {
  const [consent, setConsent] = useState(false);
  return <form onSubmit={(event) => event.preventDefault()} noValidate className="w-full">
    <div className="flex items-end gap-4"><label className="sr-only" htmlFor={dark ? 'nl-footer' : 'nl-main'}>Email</label><input id={dark ? 'nl-footer' : 'nl-main'} type="email" placeholder="Your email address" className={`field ${dark ? 'border-white/25 text-background placeholder:text-background/50 focus:border-background' : ''}`} /><button type="submit" className="eyebrow whitespace-nowrap pb-3">Subscribe</button></div>
    <label className={`mt-4 flex items-start gap-3 text-xs ${dark ? 'text-background/70' : 'text-muted-foreground'}`}><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 accent-current" />I agree to receive occasional letters about new pieces. Unsubscribe any time.</label>
  </form>;
}

function Footer() {
  const columns = [
    { title: 'Shop', links: [['/collections/all', 'All pieces'], ['/collections/earrings', 'Earrings'], ['/collections/necklaces', 'Necklaces'], ['/stack-studio', 'Stack Studio'], ['/pages/gifting', 'Gifting']] },
    { title: 'Atelier', links: [['/pages/about', 'About'], ['/journal', 'Journal'], ['/pages/proof', 'Proof'], ['/pages/care', 'Care']] },
    { title: 'Help', links: [['/pages/faq', 'FAQ'], ['/pages/shipping', 'Shipping'], ['/pages/contact', 'Contact'], ['/pages/privacy', 'Privacy'], ['/pages/terms', 'Terms']] },
  ];
  return <footer className="on-dark bg-ink mt-32 border-t-2 border-white/50"><div className="mx-auto grid max-w-[1440px] gap-14 px-5 py-20 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
    <div><p className="font-display text-4xl leading-[1.05] md:text-5xl">Letters from<br /><em>the atelier.</em></p><p className="mt-4 max-w-sm text-sm text-background/60">New pieces, styling notes and the occasional quiet launch. Nothing more.</p><div className="mt-8 max-w-md"><Newsletter dark /></div></div>
    {columns.map((column) => <div key={column.title}><p className="eyebrow text-background/50">{column.title}</p><ul className="mt-6 space-y-3 text-sm">{column.links.map(([href, label]) => <li key={href}><Link href={href} className="link-underline">{label}</Link></li>)}</ul></div>)}
  </div></footer>;
}

export function Current() {
  const [hover, setHover] = useState(0);
  const ref = useReveal<HTMLDivElement>([products]);
  const plan = useMemo(() => {
    const photoProducts = products.filter((product) => product.images.length > 0);
    const featured = [...photoProducts, ...products.filter((product) => product.images.length === 0)].slice(0, 8);
    const used = new Set(featured.flatMap((product) => product.images.slice(0, 1).map((image) => image.id)));
    const secondary: Pick[] = [];
    const spare: Pick[] = [];
    photoProducts.forEach((product) => product.images.forEach((img, index) => {
      if (used.has(img.id)) return;
      (index > 0 ? secondary : spare).push({ img, p: product });
    }));
    const pool = [...secondary, ...spare];
    const take = (count: number) => pool.splice(0, count);
    return { featured, atelier: take(1)[0], strip: take(3), stack: take(3), rest: pool };
  }, []);
  const hoverPick = useMemo(() => {
    const collection = collections[hover];
    return plan.rest.find((pick) => collection && pick.p.collections.includes(collection.handle)) ?? plan.rest[hover % (plan.rest.length || 1)];
  }, [hover, plan]);
  return <div ref={ref} className="dd-current min-h-screen">
    <Header />
    <main>
      <HeroStudy />
      <div className="street-marquee overflow-hidden py-4" aria-hidden><div className="marquee-track flex w-max gap-12 whitespace-nowrap">{Array.from({ length: 2 }).map((_, index) => <div key={index} className="flex gap-12">{['Cuffs', 'Bangles', 'Statement earrings', 'Huggies', 'Bracelets', 'Studs', 'Silver tone', 'Gold tone', 'Stacks of three'].map((word) => <span key={word} className="font-funk text-3xl tracking-wide">{word} <span className="mx-6 text-white">/</span></span>)}</div>)}</div></div>
      <section className="mx-auto max-w-[1440px] px-5 pt-28 md:px-10">
        <div className="reveal mb-14 flex items-end justify-between gap-6"><div><p className="eyebrow text-muted-foreground">Photographed by the atelier</p><h2 className="font-funk mt-4 text-6xl md:text-8xl">The first <em className="hl-ink">edit</em></h2></div><Link href="/collections/all" className="link-underline eyebrow hidden pb-1 md:inline" data-testid="link-featured-all">View all</Link></div>
        {plan.featured.length === 0 ? <p className="font-display text-3xl text-muted-foreground">The edit is being arranged. Please return shortly.</p> : <ProductCarousel>{plan.featured.map((product, index) => <ProductCard key={product.id} p={product} index={index} />)}</ProductCarousel>}
      </section>
      <section className="mx-auto mt-36 grid max-w-[1440px] items-center gap-12 px-5 md:grid-cols-12 md:px-10">
        <div className="reveal md:col-span-5">{plan.atelier ? <Link href={`/products/${plan.atelier.p.handle}`} className="group block" data-testid="link-atelier-photo"><div className="shimmer photo-frame clip-diag aspect-[4/5] overflow-hidden"><div className="lift h-full"><Photo img={plan.atelier.img} /></div></div><p className="eyebrow mt-3 text-[9px] text-muted-foreground">{plan.atelier.p.name} · {plan.atelier.img.label}</p></Link> : <div className="skeleton aspect-[4/5]" />}</div>
        <div className="reveal md:col-span-6 md:col-start-7"><p className="eyebrow text-muted-foreground">The atelier</p><p className="font-display mt-6 text-3xl font-semibold leading-[1.12] md:text-[2.9rem]">We think fine taste should not require a fine-jewellery budget. So we edit hard, keep the line small, and design every piece to be worn <em className="not-italic">more than once.</em></p><Link href="/pages/about" className="link-underline eyebrow mt-10 inline-block pb-1" data-testid="link-about">Read our story</Link></div>
      </section>
      {plan.strip.length > 0 && <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10" data-testid="section-worn">
        <div className="reveal mb-12 flex items-end justify-between gap-6 border-b hairline pb-6"><h2 className="font-funk text-6xl leading-[1] md:text-8xl">As <em className="hl-ink">worn.</em></h2><p className="eyebrow max-w-[16rem] text-right text-[9.5px] text-muted-foreground">Owner photographs, from each piece&apos;s album</p></div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-12 md:gap-6">{plan.strip.map((pick, index) => <Link key={pick.img.id} href={`/products/${pick.p.handle}`} className={`group reveal block ${['col-span-2 md:col-span-6', 'md:col-span-3 md:mt-24', 'md:col-span-3 md:mt-48'][index]}`} style={{ transitionDelay: `${index * 90}ms` }} data-testid={`link-worn-${pick.p.handle}`}><div className={`shimmer photo-frame overflow-hidden ${index === 0 ? 'aspect-[4/5]' : 'aspect-[3/4]'}`}><div className="lift h-full"><Photo img={pick.img} /></div></div><div className="mt-3 flex items-baseline justify-between gap-3"><p className="product-title text-lg font-semibold">{pick.p.name}</p><span className="eyebrow text-[8.5px] text-muted-foreground">{pick.img.label}</span></div></Link>)}</div>
      </section>}
      <section className="on-dark bg-ink mt-36"><div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 md:grid-cols-[1fr_1fr] md:px-10">
        <div><p className="eyebrow text-background/50">Index of edits</p><h2 className="font-funk mt-4 text-6xl md:text-7xl">Every collection</h2><ol className="mt-10">{collections.map((collection, index) => <li key={collection.handle} onMouseEnter={() => setHover(index)} onFocus={() => setHover(index)}><Link href={`/collections/${collection.handle}`} className="idx-row group flex items-baseline gap-5 border-b border-white/10 py-3.5" data-testid={`link-collection-${collection.handle}`}><span className="w-7 text-[10px] tabular-nums text-background/40">{String(index + 1).padStart(2, '0')}</span><span className="font-display text-2xl font-semibold transition-transform duration-500 group-hover:translate-x-2 md:text-[1.75rem]">{collection.title}</span><span className="ml-auto hidden text-xs text-background/45 md:inline">{collection.subtitle}</span></Link></li>)}</ol></div>
        <div className="hidden md:block"><div className="sticky top-32">{hoverPick ? <div key={hoverPick.img.id} className="fade-in"><div className="clip-diag aspect-[4/5] overflow-hidden bg-white/5"><Photo img={hoverPick.img} /></div><p className="eyebrow mt-4 text-background/50">{hoverPick.p.name} · Owner photograph</p></div> : <div className="grid aspect-[4/5] place-items-center border border-white/10"><p className="font-display text-4xl italic text-background/40">{collections[hover]?.title}</p></div>}</div></div>
      </div></section>
      <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10"><div className="grid items-end gap-12 md:grid-cols-12">
        <div className="reveal md:col-span-5"><p className="eyebrow text-muted-foreground">Stack Studio</p><h2 className="font-funk mt-4 text-6xl leading-[.95] md:text-8xl">Choose three.<br /><em className="hl-ink">See them together.</em></h2><p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted-foreground">Compose a trio, watch the total update as you go, and save the stack on this device.</p><Link href="/stack-studio" className="btn-ink mt-10" data-testid="link-stack-teaser">Open the studio</Link></div>
        <div className="reveal grid grid-cols-3 gap-3 md:col-span-6 md:col-start-7">{plan.stack.map((pick, index) => <Link key={pick.img.id} href={`/products/${pick.p.handle}`} className="group block" style={{ marginTop: `${index * 40}px` }} data-testid={`link-stack-photo-${index}`}><div className="shimmer photo-frame aspect-[4/5] overflow-hidden"><div className="lift h-full"><Photo img={pick.img} /></div></div><p className="eyebrow mt-2 text-[9px] text-muted-foreground">{String(index + 1).padStart(2, '0')} / 03 · <span className="product-title">{pick.p.name}</span></p></Link>)}</div>
      </div></section>
      <section className="mx-auto mt-36 max-w-[1440px] px-5 md:px-10">
        <div className="reveal mb-12 flex items-end justify-between border-b hairline pb-6"><h2 className="font-funk text-6xl md:text-7xl">From the journal</h2><Link href="/journal" className="link-underline eyebrow pb-1" data-testid="link-journal-all">All notes</Link></div>
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]">{articles.map((article, index) => <Link key={article.slug} href={`/journal/${article.slug}`} className="group reveal block" style={{ transitionDelay: `${index * 80}ms` }} data-testid={`link-article-${article.slug}`}><div className={`journal-visual flex aspect-[5/3] items-center justify-center overflow-hidden border hairline p-5 transition-colors duration-500 ${index === 1 ? 'bg-white text-black' : 'bg-black text-white'}`}><JournalIllustration kind={article.kind} /></div><p className="eyebrow mt-5 text-muted-foreground">{article.kicker}</p><h3 className="font-display mt-2 text-2xl font-semibold leading-tight">{article.title}</h3><p className="mt-2 text-sm text-muted-foreground">{article.dek}</p></Link>)}</div>
      </section>
      <section className="explore-editorial mt-36" data-testid="section-why"><div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28"><p className="eyebrow mb-8 text-muted-foreground">Explore</p><div className="grid border border-black md:grid-cols-2">
        {[{ title: 'Your Bag, Always Within Reach', body: 'Your favourite pieces and saved selections stay close, making it easy to return and continue exploring.', href: '/wishlist', link: 'Visit your wishlist' }, { title: 'Thoughtfully Chosen. Clearly Presented.', body: 'Find product descriptions and photographs together, with the available details shown for each piece.', href: '/collections/all', link: 'Browse the edit' }].map((item, index) => <article key={item.title} className={`explore-card flex min-h-[280px] flex-col items-start p-7 md:min-h-[340px] md:p-12 ${index === 0 ? 'bg-black text-white' : 'border-t border-black bg-white text-black md:border-l md:border-t-0'}`}><p className="eyebrow opacity-65">{index === 0 ? 'Saved for you' : 'The collection'}</p><h2 className="product-title mt-10 max-w-lg text-3xl leading-[1.04] md:mt-auto md:pt-14 md:text-4xl">{item.title}</h2><p className="mt-4 max-w-lg text-sm leading-relaxed opacity-75">{item.body}</p><Link href={item.href} className="link-underline eyebrow mt-7 inline-block border-b border-current pb-2 text-[9px]" data-testid={`link-why-${index}`}>{item.link}</Link></article>)}
      </div></div></section>
      <section className="mx-auto mt-24 w-full max-w-[1440px] border-t hairline px-5 py-20 md:px-10 md:py-28"><div className="reveal mx-auto max-w-xl"><p className="eyebrow text-muted-foreground">First to know</p><p className="font-display mt-5 text-3xl md:text-4xl">Hear when the atelier opens.</p><div className="mt-8 max-w-md"><Newsletter /></div></div></section>
    </main>
    <Footer />
  </div>;
}
