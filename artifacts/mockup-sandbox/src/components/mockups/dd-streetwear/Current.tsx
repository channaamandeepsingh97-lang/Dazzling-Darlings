import { useEffect, useState } from 'react';
import type { AnchorHTMLAttributes } from 'react';
function Link({children, ...props}: AnchorHTMLAttributes<HTMLAnchorElement>) { return <a {...props} onClick={e => e.preventDefault()}>{children}</a>; }
import { ArrowRight, Pause, Play } from 'lucide-react';
import './_group.css';
const mediaUrl = (u: string) => u;
/** AI-generated campaign crops (not catalogue photography). */
export const CAMPAIGN = [
  { id: 'campaign-model', w: 1200, h: 1500, label: 'Portrait', alt: 'Campaign portrait of a woman in a black outfit wearing statement jewellery', pos: '50% 30%' },
  { id: 'campaign-ear-detail', w: 900, h: 1200, label: 'Ear', alt: 'Close campaign crop of a statement earring', pos: '50% 40%' },
  { id: 'campaign-wrist-detail', w: 1000, h: 1000, label: 'Wrist', alt: 'Close campaign crop of a cuff on the wrist', pos: '50% 50%' },
].map((c) => ({ ...c, avif: mediaUrl(`/api/media/${c.id}.avif`), webp: mediaUrl(`/api/media/${c.id}.webp`) }));


const CUT_MS = 6800;
const LINES = [
  { k: 'Cut 01 · The look', a: 'Made to be', b: 'noticed.' },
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

/** Black-and-white editorial campaign: three timed cuts of one AI-generated campaign image. */
export function Current() {
  const reduced = useReducedMotion();
  const [cut, setCut] = useState(0);
  const [paused, setPaused] = useState(false);
  const running = !paused && !reduced;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setCut((c) => (c + 1) % CAMPAIGN.length), CUT_MS);
    return () => window.clearTimeout(t);
  }, [cut, running]);

  const line = LINES[cut];
  return (
    <section className="hero-noir on-dark relative isolate overflow-hidden bg-[var(--ink)] text-[var(--paper)]" aria-roledescription="carousel" aria-label="Campaign" data-testid="section-hero">
      <div className="mx-auto grid max-w-[1440px] md:min-h-[min(92dvh,900px)] md:grid-cols-[1.08fr_0.92fr]">
        {/* Stage */}
        <div className="relative aspect-[4/5] overflow-hidden md:aspect-auto">
          {CAMPAIGN.map((c, i) => (
            <figure key={c.id} className={`cut absolute inset-0 ${i === cut ? 'is-on' : ''} ${running ? '' : 'is-still'}`} aria-hidden={i !== cut} role="group" aria-roledescription="slide" aria-label={`${i + 1} of 3: ${c.label}`}>
              <picture className="block h-full w-full">
                <source srcSet={c.avif} type="image/avif" />
                <img src={c.webp} alt={i === cut ? c.alt : ''} width={c.w} height={c.h} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} className="cut-img h-full w-full object-cover grayscale-[.15]" style={{ objectPosition: c.pos }} data-testid={`img-${c.id}`} />
              </picture>
            </figure>
          ))}
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[var(--ink)]/70 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[var(--ink)]/40" />
          {/* registration marks */}
          <span className="pointer-events-none absolute left-4 top-4 z-10 h-5 w-5 border-l border-t border-white/50" />
          <span className="pointer-events-none absolute right-4 top-4 z-10 h-5 w-5 border-r border-t border-white/50" />
          <p className="eyebrow absolute bottom-4 left-4 z-10 text-[8.5px] text-white/70" data-testid="text-ai-note">AI campaign imagery · not catalogue photography</p>
        </div>

        {/* Copy */}
        <div className="relative flex flex-col justify-between gap-10 px-5 pb-10 pt-8 md:px-12 md:pb-12 md:pt-16">
          <div className="flex items-center justify-between">
            <p className="eyebrow text-[9.5px] text-white/60">Dazzling Darlings · Campaign 01</p>
            <p className="eyebrow tabular-nums text-[9.5px] text-white/60" aria-live="polite">{String(cut + 1).padStart(2, '0')} / 03</p>
          </div>

          <div>
            <p key={`k${cut}`} className="eyebrow line-in text-[10px] text-[#c9a3a8]">{line.k}</p>
            <h1 className="font-display mt-6 text-[3.4rem] leading-[.9] md:text-[6.4rem]">
              <span className="sr-only">Made to be noticed. Styled to be you.</span>
              <span aria-hidden key={`a${cut}`} className="line-in block">{line.a}</span>
              <em aria-hidden key={`b${cut}`} className="line-in block pl-[14%]" style={{ animationDelay: '140ms' }}>{line.b}</em>
            </h1>
            <p className="mt-8 max-w-sm text-[15px] leading-relaxed text-white/65">
              Statement cuffs, sculpted bangles and earrings with presence, chosen for women who wear their jewellery first and the outfit second.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/collections/all" className="btn-paper" data-testid="link-hero-shop">Shop the edit <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.3} /></Link>
              <Link href="/stack-studio" className="btn-line" data-testid="link-hero-stack">Build a stack</Link>
            </div>
          </div>

          <div className="flex items-stretch gap-2">
            <ol className="grid flex-1 grid-cols-3 gap-2" aria-label="Choose campaign cut">
              {CAMPAIGN.map((c, i) => (
                <li key={c.id}>
                  <button type="button" onClick={() => setCut(i)} aria-current={i === cut ? 'true' : undefined} aria-label={`Show cut ${i + 1}: ${c.label}`} className={`group w-full pt-3 text-left ${i === cut ? 'text-white' : 'text-white/45 hover:text-white/80'}`} data-testid={`button-hero-cut-${i}`}>
                    <span className="relative block h-px w-full overflow-hidden bg-white/20">
                      <span key={`${cut}-${running}`} className={`absolute inset-0 origin-left bg-white ${i === cut ? (running ? 'cut-progress' : 'scale-x-100') : i < cut ? 'scale-x-100 opacity-40' : 'scale-x-0'}`} style={{ animationDuration: `${CUT_MS}ms` }} />
                    </span>
                    <span className="eyebrow mt-3 block text-[9px]">{String(i + 1).padStart(2, '0')} {c.label}</span>
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => setPaused((v) => !v)} disabled={reduced} aria-pressed={paused || reduced} aria-label={reduced ? 'Autoplay off (reduced motion)' : paused ? 'Play campaign' : 'Pause campaign'} className="grid h-10 w-10 shrink-0 place-items-center self-end border border-white/30 transition-colors hover:border-white disabled:opacity-40" data-testid="button-hero-motion">
              {paused || reduced ? <Play className="h-3.5 w-3.5" strokeWidth={1.3} /> : <Pause className="h-3.5 w-3.5" strokeWidth={1.3} />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
