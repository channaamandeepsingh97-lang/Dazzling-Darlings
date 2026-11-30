import { JewelArt } from '@/components/jewel-art';

/** Original editorial composition. Labelled as a study, not a product photograph. */
export function HeroStudy() {
  return (
    <figure className="relative h-full w-full overflow-hidden bg-[#0e0e0e]">
      <div className="absolute inset-0 grid grid-cols-6 grid-rows-6">
        {Array.from({ length: 36 }).map((_, i) => (
          <span key={i} className="border-[0.5px] border-white/[.035]" />
        ))}
      </div>
      <div className="absolute left-[8%] top-[8%] w-[58%] fade-in" style={{ animationDelay: '200ms' }}>
        <div className="shimmer aspect-[4/5]"><JewelArt kind="necklace" finish="Gold tone" tone="dark" label="Editorial study of a gold-tone pendant necklace" /></div>
      </div>
      <div className="absolute bottom-[10%] right-[7%] w-[38%] border border-white/10 fade-in" style={{ animationDelay: '450ms' }}>
        <div className="shimmer aspect-[4/5]"><JewelArt kind="hoops" finish="Gold tone" tone="dark" variant={1} label="Editorial study of gold-tone hoops" /></div>
      </div>
      <div className="absolute right-[10%] top-[12%] w-[20%] fade-in" style={{ animationDelay: '650ms' }}>
        <div className="aspect-[4/5]"><JewelArt kind="pearl" finish="Silver tone" tone="dark" label="Editorial study of a pearl strand" /></div>
      </div>
      <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        <circle cx="68" cy="48" r="34" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth=".15" />
      </svg>
      <figcaption className="eyebrow absolute bottom-5 left-6 text-[9px] text-white/55">Editorial study · Not a product photograph</figcaption>
    </figure>
  );
}
