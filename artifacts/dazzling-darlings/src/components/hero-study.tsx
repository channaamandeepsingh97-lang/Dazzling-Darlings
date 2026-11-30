import { useState } from 'react';
import { Link } from 'wouter';
import { Pause, Play } from 'lucide-react';
import { OwnerPhoto } from '@/components/owner-photo';
import { FOLDED_STUDS } from '@/lib/media';

const petals = (n: number, r: number, len: number, w: number) =>
  Array.from({ length: n }).map((_, i) => {
    const a = (i * 360) / n;
    return (
      <path key={i} transform={`rotate(${a} 200 200)`} d={`M200 ${200 - r} C ${200 + w} ${200 - r - len * 0.45}, ${200 + w * 0.4} ${200 - r - len}, 200 ${200 - r - len} C ${200 - w * 0.4} ${200 - r - len}, ${200 - w} ${200 - r - len * 0.45}, 200 ${200 - r} Z`} />
    );
  });

const dots = (n: number, r: number, s: number) =>
  Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    return <circle key={i} cx={200 + r * Math.cos(a)} cy={200 + r * Math.sin(a)} r={s} />;
  });

/** Maroon campaign hero: still, sharp owner photograph framed by rotating mandala line-art. */
export function HeroStudy() {
  const [paused, setPaused] = useState(false);
  return (
    <figure className={`mandala-stage relative h-full w-full overflow-hidden ${paused ? 'is-paused' : ''}`}>
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative aspect-square w-[118%] max-w-none md:w-[104%]">
          <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="glint" x1="0" x2="1">
                <stop offset="0" stopColor="#f1d9a7" stopOpacity="0" />
                <stop offset=".5" stopColor="#fbecc6" stopOpacity=".95" />
                <stop offset="1" stopColor="#f1d9a7" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g className="spin-slow" fill="none" stroke="rgba(233,200,150,.32)" strokeWidth=".5">
              {petals(32, 150, 40, 9)}
              <circle cx="200" cy="200" r="194" />
              <circle cx="200" cy="200" r="148" />
            </g>
            <g className="spin-rev" fill="none" stroke="rgba(233,200,150,.45)" strokeWidth=".6">
              {petals(16, 124, 22, 11)}
              <circle cx="200" cy="200" r="122" strokeDasharray="1 4" />
            </g>
            <g className="spin-slow" fill="rgba(240,214,170,.5)">{dots(48, 172, 0.9)}</g>
            {/* moving highlight line */}
            <g className="spin-glint">
              <circle cx="200" cy="200" r="148" fill="none" stroke="url(#glint)" strokeWidth="1.4" strokeDasharray="70 860" strokeLinecap="round" />
              <circle cx="200" cy="52" r="1.8" fill="#fbecc6" />
            </g>
            <g className="spin-glint-rev">
              <circle cx="200" cy="200" r="194" fill="none" stroke="url(#glint)" strokeWidth=".9" strokeDasharray="50 1170" />
            </g>
          </svg>
          <div className="absolute left-1/2 top-1/2 aspect-[4/5] w-[44%] -translate-x-1/2 -translate-y-1/2 overflow-hidden border border-[rgba(233,200,150,.55)] p-1.5">
            <Link href={`/products/${FOLDED_STUDS.handle}`} className="block h-full w-full" data-testid="link-hero-photo" aria-label="View The Folded Studs">
              <OwnerPhoto eager />
            </Link>
          </div>
        </div>
      </div>
      <figcaption className="eyebrow absolute bottom-5 left-5 right-16 text-[9px] text-[#f3e3cf]/75">Studs · Owner photograph · Mandala frame is decorative</figcaption>
      <button type="button" onClick={() => setPaused((v) => !v)} aria-pressed={paused} aria-label={paused ? 'Play frame animation' : 'Pause frame animation'} className="absolute bottom-3 right-4 grid h-9 w-9 place-items-center border border-[#f3e3cf]/40 text-[#f3e3cf]" data-testid="button-hero-motion">
        {paused ? <Play className="h-3.5 w-3.5" strokeWidth={1.3} /> : <Pause className="h-3.5 w-3.5" strokeWidth={1.3} />}
      </button>
    </figure>
  );
}
