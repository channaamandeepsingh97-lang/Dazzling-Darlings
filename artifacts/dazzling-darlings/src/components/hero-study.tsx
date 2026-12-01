import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { CAMPAIGN } from '@/lib/media';

const CUT_MS = 6800;
const LINES = [
  { k: 'Cut 01 · The Gold Edit', a: 'Made to be', b: 'noticed.' },
  { k: 'Cut 02 · The ear', a: 'Styled to', b: 'be you.' },
  { k: 'Cut 03 · The wrist', a: 'Worn bold,', b: 'worn daily.' },
];

function useReducedMotion() {
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)');
    const f = () => setR(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return r;
}

/** Streetwear campaign: three AI-generated images revealed by a sharp diagonal wipe. */
export function HeroStudy() {
  const reduced = useReducedMotion();
  const [cut, setCut] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const running = !paused && !reduced;
  const cutDuration = cut === 0 ? 8000 : CUT_MS;
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const go = (n: number) => {
    const next = (n + CAMPAIGN.length) % CAMPAIGN.length;
    if (next !== cut) {
      setPrev(cut);
      setCut(next);
    }
  };

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(cut + 1), cutDuration);
    return () => window.clearTimeout(t);
  }, [cut, running, cutDuration]);

  const line = LINES[cut];
  return (
    <section className="hero-noir hero-street on-dark relative isolate overflow-hidden bg-[var(--ink)] text-[var(--paper)]" aria-roledescription="carousel" aria-label="Campaign" data-testid="section-hero">
      <div className="mx-auto grid max-w-[1440px] md:min-h-[min(92dvh,900px)] md:grid-cols-[1.08fr_0.92fr]">
        {/* Stage */}
        <div
          className="hero-stage relative aspect-[4/5] overflow-hidden md:aspect-auto"
          onTouchStart={(e) => { touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
          onTouchCancel={() => { touchStart.current = null; }}
          onTouchEnd={(e) => {
            if (touchStart.current == null) return;
            const dx = e.changedTouches[0].clientX - touchStart.current.x;
            const dy = e.changedTouches[0].clientY - touchStart.current.y;
            touchStart.current = null;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cut + (dx < 0 ? 1 : -1));
          }}
        >
          {CAMPAIGN.map((c, i) => (
            <figure key={c.id} className={`cut absolute inset-0 ${i === 0 ? `cut-gold-edit ${running ? '' : 'is-zoom-paused'}` : ''} ${i === cut ? 'is-on' : ''} ${i === prev && i !== cut ? 'is-prev' : ''} ${reduced || prev === null ? 'is-still' : ''}`} aria-hidden={i !== cut} role="group" aria-roledescription="slide" aria-label={`${i + 1} of 3: ${c.label}`}>
              <picture className="block h-full w-full">
                {c.avif && <source srcSet={c.avif} type="image/avif" />}
                <img src={c.webp} alt={i === cut ? c.alt : ''} width={c.w} height={c.h} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'low'} className="cut-img h-full w-full object-cover" style={{ objectPosition: c.pos }} data-testid={`img-${c.id}`} />
              </picture>
              {i === 0 && <>
                <p className="eyebrow pointer-events-none absolute left-6 top-6 z-10 bg-black/30 px-2 py-1 text-[8.5px] text-white">DAZZLING DARLINGS · CAMPAIGN 01</p>
                <Link href="/collections/earrings" tabIndex={i === cut ? 0 : -1} className="hero-earrings-cta absolute bottom-20 left-6 z-20" data-testid="link-hero-earrings">Shop Earrings <ArrowRight className="h-3 w-3" strokeWidth={1.5} /></Link>
              </>}
              {i === cut && cut !== 0 && !reduced && prev !== null && <span key={`edge${cut}`} className="cut-edge" aria-hidden />}
            </figure>
          ))}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[var(--ink)]/70 to-transparent" />
          <span className={`pointer-events-none absolute left-4 top-4 z-10 h-5 w-5 border-white/80 ${cut === 0 ? 'border-l border-t' : 'border-l-2 border-t-2'}`} />
          <span className={`pointer-events-none absolute right-4 top-4 z-10 h-5 w-5 border-white/80 ${cut === 0 ? 'border-r border-t' : 'border-r-2 border-t-2'}`} />
          {cut === 0 && <>
            <span className="pointer-events-none absolute bottom-4 left-4 z-10 h-5 w-5 border-b border-l border-white/80" />
            <span className="pointer-events-none absolute bottom-4 right-4 z-10 h-5 w-5 border-b border-r border-white/80" />
          </>}
          <div className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-2 md:flex">
            <button type="button" onClick={() => go(cut - 1)} aria-label="Previous campaign cut" className="hero-arrow" data-testid="button-hero-prev"><ChevronLeft className="h-4 w-4" /></button>
            <button type="button" onClick={() => go(cut + 1)} aria-label="Next campaign cut" className="hero-arrow" data-testid="button-hero-next"><ChevronRight className="h-4 w-4" /></button>
          </div>
          <p className={`eyebrow absolute z-10 bg-[var(--ink)]/80 px-2 py-1 text-[8.5px] text-white/80 ${cut === 0 ? 'bottom-6 left-6 right-6 w-fit' : 'bottom-4 left-4'}`} data-testid="text-ai-note">AI campaign imagery · not catalogue photography</p>
        </div>

        {/* Copy */}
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
              <em aria-hidden key={`b${cut}`} className="line-in block pl-[14%] not-italic text-[var(--red)]" style={{ animationDelay: '140ms' }}>{line.b}</em>
            </h1>
            <p className="mt-8 max-w-sm text-[15px] leading-relaxed text-white/70">
              Statement cuffs, sculpted bangles and earrings with presence, chosen for women who wear their jewellery first and the outfit second.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/collections/all" className="btn-red" data-testid="link-hero-shop">Shop the edit <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} /></Link>
              <Link href="/stack-studio" className="btn-line" data-testid="link-hero-stack">Build a stack</Link>
            </div>
          </div>

          <div className="flex items-stretch gap-2">
            <ol className="grid flex-1 grid-cols-3 gap-2" aria-label="Choose campaign cut">
              {CAMPAIGN.map((c, i) => (
                <li key={c.id}>
                  <button type="button" onClick={() => go(i)} aria-current={i === cut ? 'true' : undefined} aria-label={`Show cut ${i + 1}: ${c.label}`} className={`group w-full pt-3 text-left ${i === cut ? 'text-white' : 'text-white/55 hover:text-white/80'}`} data-testid={`button-hero-cut-${i}`}>
                    <span className="relative block h-[3px] w-full overflow-hidden bg-white/20">
                      <span key={`${cut}-${running}`} className={`absolute inset-0 origin-left ${i === cut ? 'bg-[var(--red)]' : 'bg-white'} ${i === cut ? (running ? 'cut-progress' : 'scale-x-100') : i < cut ? 'scale-x-100 opacity-40' : 'scale-x-0'}`} style={{ animationDuration: `${cutDuration}ms` }} />
                    </span>
                    <span className="eyebrow mt-3 block text-[9px]">{String(i + 1).padStart(2, '0')} {c.label}</span>
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => setPaused((v) => !v)} disabled={reduced} aria-pressed={paused || reduced} aria-label={reduced ? 'Autoplay off (reduced motion)' : paused ? 'Play campaign' : 'Pause campaign'} className="grid h-10 w-10 shrink-0 place-items-center self-end border border-white/60 bg-white text-black transition-colors hover:border-white disabled:opacity-40" data-testid="button-hero-motion">
              {paused || reduced ? <Play className="h-3.5 w-3.5" strokeWidth={1.6} /> : <Pause className="h-3.5 w-3.5" strokeWidth={1.6} />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
