import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Purely visual scroll-snap carousel. Children are rendered once (no cloned slides). */
export function ProductCarousel({ children, label = 'Featured pieces' }: { children: ReactNode; label?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [progress, setProgress] = useState(0);

  const sync = () => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft > max - 4 });
    setProgress(max > 0 ? el.scrollLeft / max : 1);
  };
  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(':scope > *');
    const w = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * w * (window.innerWidth >= 768 ? 2 : 1), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="pc" role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={track} onScroll={sync} className="pc-track" tabIndex={0} data-testid="carousel-featured">
        {children}
      </div>
      <div className="mt-8 flex items-center gap-5">
        <span className="relative block h-[3px] flex-1 bg-[var(--hair)]">
          <span className="absolute inset-y-0 left-0 w-full origin-left bg-[var(--ink)] transition-transform duration-300" style={{ transform: `scaleX(${Math.max(0.08, progress)})` }} />
        </span>
        <button type="button" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous pieces" className="pc-btn" data-testid="button-carousel-prev"><ChevronLeft className="h-4 w-4" /></button>
        <button type="button" onClick={() => step(1)} disabled={edge.end} aria-label="Next pieces" className="pc-btn" data-testid="button-carousel-next"><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
