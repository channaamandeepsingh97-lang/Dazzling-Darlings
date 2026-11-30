import './_refined.css';
const mediaUrl=(u:string)=>u;
/** AI-generated streetwear campaign images (not catalogue photography). */
export const CAMPAIGN = [
  { id: 'campaign-model', asset: 'street-earrings', w: 1200, h: 1500, label: 'Portrait', alt: 'Campaign portrait of a woman in a black outfit wearing statement jewellery', pos: '45% 22%' },
  { id: 'campaign-ear-detail', asset: 'street-chains', w: 900, h: 1200, label: 'Ear', alt: 'Close campaign crop of a statement earring', pos: '52% 25%' },
  { id: 'campaign-wrist-detail', asset: 'street-hands', w: 1000, h: 1000, label: 'Wrist', alt: 'Close campaign crop of a cuff on the wrist', pos: '50% 62%' },
].map((c) => ({ ...c, avif: mediaUrl(`/api/media/${c.asset}.avif`), webp: mediaUrl(`/api/media/${c.asset}.webp`) }));

export function FramingCheck(){return <div className="hero-noir hero-street on-dark grid bg-[var(--ink)] text-[var(--paper)] md:grid-cols-2">{CAMPAIGN.slice(1).map(c=><div key={c.id} className="hero-stage relative aspect-[4/5] overflow-hidden md:aspect-auto md:h-[min(92dvh,900px)]"><figure className="cut is-on is-still absolute inset-0"><picture className="block h-full w-full"><source srcSet={c.avif} type="image/avif"/><img src={c.webp} alt={c.alt} width={c.w} height={c.h} className="cut-img h-full w-full object-cover" style={{objectPosition:c.pos}} data-testid={`img-${c.id}`}/></picture></figure></div>)}</div>}
