import { useId } from 'react';
import { cn } from '@/lib/utils';

type Props = {
  kind: string;
  finish: string;
  tone?: 'light' | 'dark';
  variant?: number;
  className?: string;
  label?: string;
};

const GOLD = ['#f6e3a8', '#d6ae5c', '#9c7330', '#e9cc84', '#b88a3e'];
const SILVER = ['#f4f4f2', '#c9c9c6', '#8a8a87', '#e3e3e0', '#a9a9a6'];

/** Original illustrative studies, 4:5. Metal tones appear only on the jewellery itself. */
export function JewelArt({ kind, finish, tone = 'light', variant = 0, className, label }: Props) {
  const uid = useId().replace(/:/g, '');
  const m = finish.toLowerCase().includes('silver') ? SILVER : GOLD;
  const g = `m${uid}`;
  const gs = `s${uid}`;
  const pr = `p${uid}`;
  const bg = tone === 'dark' ? '#111111' : '#f1f1ef';
  const line = tone === 'dark' ? 'rgba(255,255,255,.09)' : 'rgba(0,0,0,.07)';
  const shade = tone === 'dark' ? 'rgba(0,0,0,.55)' : 'rgba(0,0,0,.10)';
  const metal = `url(#${g})`;
  const rot = [0, -8, 6][variant % 3];

  const art = (() => {
    switch (kind) {
      case 'hoops':
        return (
          <g>
            <ellipse cx="200" cy="420" rx="120" ry="7" fill={shade} />
            <circle cx="160" cy="250" r="88" fill="none" stroke={metal} strokeWidth="15" />
            <circle cx="160" cy="250" r="88" fill="none" stroke={`url(#${gs})`} strokeWidth="2" opacity=".6" />
            <circle cx="252" cy="268" r="74" fill="none" stroke={metal} strokeWidth="13" />
            <path d="M160 162 v-22" stroke={metal} strokeWidth="3" />
            <path d="M252 194 v-22" stroke={metal} strokeWidth="3" />
          </g>
        );
      case 'necklace':
        return (
          <g>
            <path d="M60 90 C 90 300, 310 300, 340 90" fill="none" stroke={metal} strokeWidth="2.4" />
            {Array.from({ length: 23 }).map((_, i) => {
              const t = i / 22;
              const x = (1 - t) ** 3 * 60 + 3 * (1 - t) ** 2 * t * 90 + 3 * (1 - t) * t * t * 310 + t ** 3 * 340;
              const y = (1 - t) ** 3 * 90 + 3 * (1 - t) ** 2 * t * 300 + 3 * (1 - t) * t * t * 300 + t ** 3 * 90;
              return <circle key={i} cx={x} cy={y} r="3.2" fill={metal} />;
            })}
            <path d="M200 248 v14" stroke={metal} strokeWidth="2" />
            <path d="M200 262 L224 300 L200 352 L176 300 Z" fill={metal} />
            <path d="M200 262 L200 352 M176 300 L224 300" stroke={`url(#${gs})`} strokeWidth="1" opacity=".7" />
            <ellipse cx="200" cy="430" rx="70" ry="5" fill={shade} />
          </g>
        );
      case 'ring':
        return (
          <g>
            <ellipse cx="200" cy="410" rx="110" ry="8" fill={shade} />
            <ellipse cx="200" cy="300" rx="104" ry="96" fill="none" stroke={metal} strokeWidth="16" />
            <ellipse cx="200" cy="300" rx="104" ry="96" fill="none" stroke={`url(#${gs})`} strokeWidth="2" opacity=".5" />
            <path d="M172 206 L186 180 L214 180 L228 206 L200 222 Z" fill={metal} />
            <path d="M160 172 L176 140 L224 140 L240 172 L200 206 Z" fill={tone === 'dark' ? '#eaeaea' : '#ffffff'} stroke={metal} strokeWidth="2.5" />
            <path d="M176 140 L200 206 L224 140 M160 172 L240 172 M188 140 L200 172 L212 140" stroke="rgba(0,0,0,.18)" strokeWidth="1" fill="none" />
          </g>
        );
      case 'bracelet':
        return (
          <g>
            <ellipse cx="200" cy="400" rx="150" ry="9" fill={shade} />
            <ellipse cx="200" cy="270" rx="140" ry="64" fill="none" stroke={metal} strokeWidth="9" />
            {Array.from({ length: 18 }).map((_, i) => {
              const a = (i / 18) * Math.PI * 2;
              return <ellipse key={i} cx={200 + Math.cos(a) * 140} cy={270 + Math.sin(a) * 64} rx="9" ry="6" fill="none" stroke={metal} strokeWidth="3.5" transform={`rotate(${(a * 180) / Math.PI} ${200 + Math.cos(a) * 140} ${270 + Math.sin(a) * 64})`} />;
            })}
            <circle cx="200" cy="334" r="12" fill={metal} />
          </g>
        );
      case 'handchain':
        return (
          <g>
            <path d="M124 470 C105 421 103 374 108 326 L119 181 C121 154 159 153 161 183 L164 279 L174 127 C176 97 215 99 216 130 L217 273 L233 145 C237 116 274 122 273 153 L265 286 L286 189 C292 162 328 174 321 204 L302 337 C296 385 274 431 251 470" fill="none" stroke="rgba(95,72,59,.35)" strokeWidth="2" strokeLinejoin="round" />
            <path d="M111 367 C151 381 255 382 300 366" fill="none" stroke={metal} strokeWidth="9" />
            <path d="M111 367 C151 381 255 382 300 366" fill="none" stroke={`url(#${gs})`} strokeWidth="2" opacity=".75" />
            <path d="M204 378 C204 342 199 323 190 302 C184 287 179 270 181 248" fill="none" stroke={metal} strokeWidth="4" />
            <circle cx="181" cy="241" r="15" fill="none" stroke={metal} strokeWidth="5" />
            <circle cx="181" cy="241" r="7" fill="none" stroke={metal} strokeWidth="2" />
            <circle cx="204" cy="378" r="6" fill={metal} />
          </g>
        );
      case 'studs':
        return (
          <g>
            {[
              [140, 230, 1],
              [262, 280, 0.82],
            ].map(([x, y, s], i) => (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                {Array.from({ length: 8 }).map((_, k) => (
                  <ellipse key={k} cx="0" cy="-34" rx="14" ry="26" fill={metal} transform={`rotate(${k * 45})`} />
                ))}
                <circle r="20" fill={tone === 'dark' ? '#ededed' : '#ffffff'} stroke={metal} strokeWidth="3" />
                <circle r="7" fill={`url(#${gs})`} />
              </g>
            ))}
            <ellipse cx="200" cy="410" rx="110" ry="6" fill={shade} />
          </g>
        );
      default:
        return (
          <g>
            <path d="M70 100 C 100 320, 300 320, 330 100" fill="none" stroke={metal} strokeWidth="1.2" />
            {Array.from({ length: 15 }).map((_, i) => {
              const t = i / 14;
              const x = (1 - t) ** 3 * 70 + 3 * (1 - t) ** 2 * t * 100 + 3 * (1 - t) * t * t * 300 + t ** 3 * 330;
              const y = (1 - t) ** 3 * 100 + 3 * (1 - t) ** 2 * t * 320 + 3 * (1 - t) * t * t * 320 + t ** 3 * 100;
              return <circle key={i} cx={x} cy={y} r="11" fill={`url(#${pr})`} />;
            })}
            <circle cx="200" cy="300" r="22" fill={`url(#${pr})`} />
            <path d="M200 276 v-14" stroke={metal} strokeWidth="2.5" />
            <ellipse cx="200" cy="430" rx="80" ry="5" fill={shade} />
          </g>
        );
    }
  })();

  return (
    <svg viewBox="0 0 400 500" className={cn('block h-full w-full', className)} role="img" aria-label={label ?? `Illustrated study of ${finish.toLowerCase()} ${kind}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={m[0]} />
          <stop offset=".35" stopColor={m[1]} />
          <stop offset=".6" stopColor={m[2]} />
          <stop offset=".8" stopColor={m[3]} />
          <stop offset="1" stopColor={m[4]} />
        </linearGradient>
        <linearGradient id={gs} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={pr} cx=".35" cy=".3" r=".75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor="#ecebe7" />
          <stop offset="1" stopColor="#a9a8a3" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill={bg} />
      <path d="M0 470 H400 M30 0 V500 M370 0 V500" stroke={line} strokeWidth="1" />
      <g transform={`rotate(${rot} 200 260)`}>{art}</g>
    </svg>
  );
}
