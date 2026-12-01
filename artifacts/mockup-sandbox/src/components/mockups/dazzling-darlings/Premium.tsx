import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import './_group.css';

type Product = {
  id: number;
  handle: string;
  name: string;
  type: 'Earrings' | 'Bracelets';
  finish: string;
  price: number;
  description: string;
  image: string;
  alt: string;
};

const products: Product[] = [
  { id: 1, handle: 'the-lattice-drop-earrings', name: 'The Lattice Drop Earrings', type: 'Earrings', finish: 'Gold tone', price: 1190, description: 'A long drop silhouette with a repeating openwork motif and clear accents, shown in the owner-supplied product photograph.', image: 'wa60', alt: 'The Lattice Drop Earrings, gold-tone drop pair with clear accents' },
  { id: 2, handle: 'the-pendant-huggies', name: 'The Pendant Huggies', type: 'Earrings', finish: 'Gold tone', price: 1090, description: 'Small gold-tone hoops with suspended clear-accent drops. The photograph shows the shape and styling of this design.', image: 'wa61', alt: 'The Pendant Huggies, gold-tone hoops with suspended clear-accent drops' },
  { id: 3, handle: 'the-orbit-cuff', name: 'The Orbit Cuff', type: 'Bracelets', finish: 'Gold tone', price: 1290, description: 'An open multi-row cuff silhouette with fine gold-tone bands and round clear accents. Sizing and construction details await confirmation.', image: 'wa62', alt: 'The Orbit Cuff, open gold-tone multi-row cuff with round accents' },
  { id: 4, handle: 'the-beaded-bracelet', name: 'The Beaded Bracelet', type: 'Bracelets', finish: 'Gold tone', price: 890, description: 'A line of round gold-tone beads with a clasp and extension chain. View both the isolated piece and its on-wrist styling.', image: 'wa64', alt: 'The Beaded Bracelet, gold-tone bead bracelet on white' },
  { id: 5, handle: 'the-sculpted-silver-cuff', name: 'The Sculpted Silver-Tone Cuff', type: 'Bracelets', finish: 'Silver tone', price: 1490, description: 'A broad silver-tone open cuff with a ribbed, sculptural surface. Silver tone describes its visible colour, not its metal composition.', image: 'wa65', alt: 'The Sculpted Silver-Tone Cuff, broad ribbed silver-tone open cuff' },
  { id: 6, handle: 'the-knot-bangle', name: 'The Knot Bangle', type: 'Bracelets', finish: 'Gold tone', price: 1290, description: 'An intertwined knot centres a slim gold-tone bangle. The album includes a product view and an on-wrist photograph.', image: 'wa67', alt: 'The Knot Bangle, gold-tone bangle with an intertwined knot' },
  { id: 7, handle: 'the-paperclip-bracelet', name: 'The Paperclip Bracelet', type: 'Bracelets', finish: 'Gold tone', price: 990, description: 'An elongated link bracelet in a gold-tone finish, photographed alone and on the wrist. Final length and adjustment range await confirmation.', image: 'wa69', alt: 'The Paperclip Bracelet, fine gold-tone elongated link chain' },
  { id: 8, handle: 'the-starlight-bangle', name: 'The Starlight Bangle', type: 'Bracelets', finish: 'Gold tone', price: 1390, description: 'A narrow gold-tone bangle with spaced clear accents and fine edge detailing. The on-wrist view offers styling context, not a size guarantee.', image: 'wa71', alt: 'The Starlight Bangle, gold-tone bangle with small clear accents' },
  { id: 9, handle: 'the-botanical-cuff', name: 'The Botanical Cuff', type: 'Bracelets', finish: 'Gold tone', price: 1490, description: 'An open gold-tone cuff with an engraved botanical-inspired surface. Three distinct photographs show the product, worn styling and a closer detail.', image: 'wa72', alt: 'The Botanical Cuff, engraved gold-tone open cuff' },
  { id: 10, handle: 'the-motif-cuff', name: 'The Motif Cuff', type: 'Bracelets', finish: 'Gold tone', price: 1590, description: 'A patterned open cuff with ornamental motifs and small clear accents. The paired styling photo does not confirm that two pieces are included.', image: 'wa76', alt: 'The Motif Cuff, ornamental gold-tone cuff with clear accents' },
  { id: 11, handle: 'the-checker-bangle', name: 'The Checker Bangle', type: 'Bracelets', finish: 'Gold tone', price: 1390, description: 'A gold-tone bangle with alternating polished squares and clear accents. Materials and dimensions will be published after owner confirmation.', image: 'wa78', alt: 'The Checker Bangle, angled gold-tone bangle with alternating squares and clear accents' },
  { id: 12, handle: 'the-nail-bangle', name: 'The Nail Bangle', type: 'Bracelets', finish: 'Gold tone', price: 1290, description: 'A gold-tone nail-inspired silhouette with clear detailing at the head, photographed on stone. Opening mechanism and fit await confirmation.', image: 'wa79', alt: 'The Nail Bangle, gold-tone nail-inspired bangle on stone' },
];

const campaign = [
  { title: 'Portrait', number: '01', src: '/__mockup/images/dd-campaign-hero.webp', alt: 'Dazzling Darlings campaign portrait featuring gold statement earrings', pos: '50% 32%', line1: 'Wear the', line2: 'first thing.' },
  { title: 'Ear', number: '02', src: '/__mockup/images/dd-campaign-ear-detail.jpg', alt: 'Campaign portrait styled with sculptural gold earrings', pos: '52% 28%', line1: 'A little', line2: 'more presence.' },
  { title: 'Wrist', number: '03', src: '/__mockup/images/dd-campaign-wrist-detail.jpg', alt: 'Campaign styling with layered gold cuffs at the wrist', pos: '50% 46%', line1: 'Let the', line2: 'details speak.' },
];

const money = (price: number) => `₹${price.toLocaleString('en-IN')}`;

function ProductCard({ product, saved, onWishlist, onAddToBag }: { product: Product; saved: boolean; onWishlist: (product: Product) => void; onAddToBag: (product: Product) => void }) {
  return (
    <article className="dp-card">
      <a className="dp-product-image" href="#collection" aria-label={`View ${product.name}`}>
        <img src={`/__mockup/images/dd-catalogue-${product.image}.jpg`} alt={product.alt} loading="eager" />
        <span className="dp-image-caption">ATELIER PHOTOGRAPH</span>
        <span className="dp-view"><ArrowUpRight size={17} strokeWidth={1.5} /></span>
      </a>
      <button className={`dp-wish ${saved ? 'is-saved' : ''}`} onClick={() => onWishlist(product)} type="button" aria-pressed={saved} aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}>
        <Heart size={17} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} />
      </button>
      <div className="dp-product-meta">
        <div><p className="dp-product-type">{product.type} <span>·</span> {product.finish}</p><h3>{product.name}</h3></div>
        <span className="dp-price">Preview · {money(product.price)}</span>
      </div>
      <p className="dp-description">{product.description}</p>
      <button className="dp-add-bag" type="button" onClick={() => onAddToBag(product)}>Add to bag preview <ArrowRight size={13} /></button>
    </article>
  );
}

function ArrowLink({ href, children }: { href: string; children: string }) {
  return <a href={href} className="dp-arrow-link">{children}<ArrowRight size={15} strokeWidth={1.5} /></a>;
}

export function Premium() {
  const [slide, setSlide] = useState(0);
  const [saved, setSaved] = useState<string[]>([]);
  const [category, setCategory] = useState<'All pieces' | 'Earrings' | 'Bracelets'>('All pieces');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const heroTimer = useRef<number | undefined>(undefined);
  const activeCampaign = campaign[slide];
  const savedProducts = products.filter((product) => saved.includes(product.handle));
  const filtered = useMemo(() => products.filter((product) => (category === 'All pieces' || product.type === category) && (!query.trim() || `${product.name} ${product.type} ${product.finish}`.toLowerCase().includes(query.trim().toLowerCase()))), [category, query]);
  const searchResults = useMemo(() => products.filter((product) => !query.trim() || `${product.name} ${product.type} ${product.finish}`.toLowerCase().includes(query.trim().toLowerCase())), [query]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    heroTimer.current = window.setInterval(() => setSlide((current) => (current + 1) % campaign.length), 8500);
    return () => window.clearInterval(heroTimer.current);
  }, []);

  const goToSlide = (next: number) => {
    window.clearInterval(heroTimer.current);
    setSlide((next + campaign.length) % campaign.length);
  };
  const toggleWishlist = (product: Product) => setSaved((current) => current.includes(product.handle) ? current.filter((handle) => handle !== product.handle) : [...current, product.handle]);

  return (
    <div className="dd-premium">
      <style>{`
        .dd-premium{--wine:#581d2c;--wine-deep:#32141d;--ivory:#f5f0e7;--ivory-deep:#e9e0d3;--gold:#a78049;--gold-light:#d5bd91;--charcoal:#282322;--muted:#766e66;--line:rgba(67,45,39,.18);--serif:'Cormorant Garamond',Georgia,serif;--sans:'Space Grotesk',sans-serif;background:var(--ivory);color:var(--charcoal);font-family:var(--sans);font-size:14px;line-height:1.55;overflow:hidden}
        .dd-premium *{box-sizing:border-box;border-radius:0}
        .dd-premium a{color:inherit;text-decoration:none}.dd-premium button,.dd-premium input{font:inherit}.dd-premium button{color:inherit;cursor:pointer}.dd-premium img{display:block;width:100%}
        .dp-announcement{display:flex;justify-content:center;align-items:center;min-height:33px;background:var(--wine);color:var(--ivory);font-size:9px;letter-spacing:.22em;text-transform:uppercase}
        .dp-header{position:sticky;top:0;z-index:40;background:rgba(245,240,231,.96);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
        .dp-header-inner{height:82px;max-width:1480px;margin:auto;padding:0 5.5%;display:grid;grid-template-columns:1fr auto 1fr;align-items:center}
        .dp-nav{display:flex;gap:26px;align-items:center}.dp-nav a,.dp-tools button{font-size:10px;letter-spacing:.13em;text-transform:uppercase}
        .dp-nav a{position:relative}.dp-nav a:after{content:'';position:absolute;left:0;bottom:-6px;width:100%;height:1px;background:var(--wine);transform:scaleX(0);transform-origin:left;transition:transform .3s}.dp-nav a:hover:after{transform:scaleX(1)}
        .dp-brand{display:flex;flex-direction:column;text-align:center;line-height:1}.dp-brand strong{font-family:var(--serif);font-size:30px;letter-spacing:.04em;font-weight:600;color:var(--wine)}.dp-brand span{margin-top:7px;font-size:8px;letter-spacing:.26em;text-transform:uppercase;color:var(--muted)}
        .dp-tools{display:flex;justify-content:flex-end;align-items:center;gap:22px}.dp-icon{position:relative;border:0;background:transparent;padding:7px;display:inline-flex;align-items:center;gap:7px}.dp-icon small{font-size:9px;letter-spacing:.08em;text-transform:uppercase}
        .dp-menu{display:none}.dp-mobile-nav{display:none}
        .dp-hero{background:#090909;color:var(--ivory);min-height:590px;display:grid;grid-template-columns:1.03fr .97fr;max-width:1600px;margin:auto}
        .dp-hero-image{position:relative;min-height:590px;background:#080808;overflow:hidden}.dp-hero-image img{height:100%;min-height:590px;object-fit:cover;object-position:var(--campaign-pos);opacity:.94;transition:opacity .6s,transform 1.4s;transform:scale(1.01)}.dp-hero-image:hover img{transform:scale(1.035)}
        .dp-image-label{position:absolute;bottom:22px;left:24px;font-size:9px;letter-spacing:.19em;text-transform:uppercase;color:#f5f0e7;background:rgba(0,0,0,.44);padding:8px 11px}
        .dp-hero-copy{display:flex;flex-direction:column;justify-content:space-between;padding:36px clamp(32px,6vw,96px) 36px clamp(34px,5vw,76px);background:linear-gradient(135deg,#111 0%,#080808 100%)}
        .dp-hero-top{display:flex;justify-content:space-between;color:rgba(245,240,231,.62);font-size:9px;letter-spacing:.22em;text-transform:uppercase}
        .dp-hero-center{padding:42px 0}.dp-kicker{font-size:9px;letter-spacing:.27em;text-transform:uppercase;color:var(--gold-light)}.dp-hero h1{font-family:var(--serif);font-weight:500;font-size:clamp(58px,7vw,104px);letter-spacing:-.035em;line-height:.85;margin:22px 0 28px}.dp-hero h1 em{font-style:normal;color:var(--gold-light);padding-left:12%}
        .dp-hero-description{max-width:365px;color:rgba(245,240,231,.72);font-size:14px;line-height:1.8}
        .dp-cta{display:inline-flex;align-items:center;justify-content:center;gap:16px;min-height:48px;padding:0 21px;margin-top:27px;background:var(--ivory);color:var(--wine)!important;font-size:9px;letter-spacing:.19em;text-transform:uppercase;border:1px solid var(--ivory);transition:background .25s,color .25s}.dp-cta:hover{background:transparent;color:var(--ivory)!important}
        .dp-hero-bottom{display:flex;align-items:flex-end;justify-content:space-between;gap:22px}.dp-hero-count{font-family:var(--serif);font-size:22px;color:var(--gold-light)}.dp-hero-count small{font:9px var(--sans);color:rgba(245,240,231,.55);letter-spacing:.18em}
        .dp-hero-controls{display:flex;gap:7px}.dp-hero-controls button{width:38px;height:38px;display:grid;place-items:center;border:1px solid rgba(245,240,231,.35);background:transparent;color:var(--ivory);transition:background .2s,color .2s}.dp-hero-controls button:hover{background:var(--ivory);color:var(--wine)}
        .dp-dots{display:flex;gap:10px;margin-left:auto;margin-right:18px}.dp-dots button{width:30px;height:28px;border:0;border-bottom:1px solid rgba(245,240,231,.3);background:transparent;color:rgba(245,240,231,.5);font-size:9px}.dp-dots button[aria-current=true]{color:var(--gold-light);border-color:var(--gold-light)}
        .dp-note{padding:13px 20px;text-align:center;background:#0a0909;color:rgba(245,240,231,.55);font-size:8px;letter-spacing:.16em;text-transform:uppercase}
        .dp-intro{padding:104px 8% 88px;max-width:1480px;margin:auto;display:grid;grid-template-columns:.8fr 1.2fr;gap:8%;align-items:end}
        .dp-section-kicker{color:var(--gold);font-size:9px;letter-spacing:.25em;text-transform:uppercase}
        .dp-intro h2,.dp-section-title{font-family:var(--serif);font-weight:500;color:var(--wine);font-size:clamp(43px,5vw,72px);line-height:.94;letter-spacing:-.025em;margin:16px 0 0}
        .dp-intro-copy{max-width:570px;font-size:15px;line-height:1.9;color:#5c534c}.dp-intro-copy p{margin:0 0 14px}
        .dp-rule{display:flex;align-items:center;gap:16px;color:var(--gold);font-size:9px;letter-spacing:.2em;text-transform:uppercase}.dp-rule:after{content:'';height:1px;flex:1;background:var(--gold-light)}
        .dp-section{padding:68px 6.5% 84px;max-width:1600px;margin:auto}.dp-section-heading{display:flex;justify-content:space-between;align-items:end;gap:20px;margin:0 0 31px}.dp-section-title{font-size:clamp(42px,5vw,66px);margin:9px 0 0}
        .dp-arrow-link{display:inline-flex;align-items:center;gap:12px;padding-bottom:6px;border-bottom:1px solid var(--gold);font-size:9px;letter-spacing:.16em;text-transform:uppercase;white-space:nowrap;transition:gap .2s}.dp-arrow-link:hover{gap:18px}
        .dp-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));column-gap:22px;row-gap:48px}
        .dp-card{position:relative;min-width:0}.dp-product-image{position:relative;display:block;aspect-ratio:4/4.8;overflow:hidden;background:#eee8de}.dp-product-image img{height:100%;object-fit:contain;mix-blend-mode:multiply;transition:transform .7s cubic-bezier(.2,.7,.2,1)}.dp-card:hover .dp-product-image img{transform:scale(1.045)}
        .dp-image-caption{position:absolute;left:12px;bottom:12px;background:rgba(245,240,231,.88);padding:6px 8px;color:#796f64;font-size:7px;letter-spacing:.16em}
        .dp-view{position:absolute;right:12px;bottom:12px;width:34px;height:34px;background:var(--wine);color:var(--ivory);display:grid;place-items:center;opacity:0;transform:translateY(5px);transition:opacity .25s,transform .25s}.dp-card:hover .dp-view,.dp-product-image:focus-visible .dp-view{opacity:1;transform:none}
        .dp-wish{position:absolute;right:10px;top:10px;width:37px;height:37px;border:1px solid rgba(67,45,39,.16);background:rgba(245,240,231,.92);display:grid;place-items:center;color:var(--wine);transition:background .2s,color .2s}.dp-wish.is-saved{background:var(--wine);color:var(--ivory)}
        .dp-product-meta{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding-top:14px}.dp-product-type{font-size:8px;color:var(--muted);letter-spacing:.15em;text-transform:uppercase;margin:0 0 4px}.dp-product-type span{color:var(--gold)}.dp-product-meta h3{font-family:var(--serif);font-weight:700;font-size:21px;line-height:1.05;margin:0;color:var(--wine);letter-spacing:-.01em}
        .dp-price{white-space:nowrap;color:var(--charcoal);font-size:11px;font-variant-numeric:tabular-nums;padding-top:16px}.dp-description{font-size:11px;line-height:1.65;color:#756c64;margin:10px 0 0}
        .dp-add-bag{display:flex;align-items:center;gap:9px;margin-top:12px;padding:7px 0;border:0;border-bottom:1px solid var(--gold-light);background:transparent;color:var(--wine);font-size:8px;letter-spacing:.13em;text-transform:uppercase}.dp-add-bag:hover{color:var(--gold)}
        .dp-chapter{background:var(--wine);color:var(--ivory);padding:82px 8%;display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:8%;position:relative;overflow:hidden}
        .dp-chapter:after{content:'DD';position:absolute;right:3%;bottom:-.55em;font-family:var(--serif);font-size:clamp(160px,28vw,380px);line-height:1;color:rgba(245,240,231,.035);pointer-events:none}
        .dp-chapter-copy{position:relative;z-index:1;max-width:520px}.dp-chapter .dp-section-kicker{color:var(--gold-light)}.dp-chapter h2{font-family:var(--serif);font-weight:500;font-size:clamp(47px,6vw,78px);line-height:.9;letter-spacing:-.03em;margin:20px 0 25px}.dp-chapter p{color:rgba(245,240,231,.72);line-height:1.8;max-width:440px}
        .dp-chapter-image{height:470px;background:#080808;position:relative;z-index:1}.dp-chapter-image img{height:100%;object-fit:cover;object-position:50% 45%;opacity:.86}
        .dp-categories{display:grid;grid-template-columns:1fr 1fr;gap:20px}.dp-category{position:relative;min-height:420px;background:#21191a;color:var(--ivory);overflow:hidden;display:flex;align-items:flex-end;padding:28px}.dp-category img{position:absolute;inset:0;height:100%;object-fit:cover;opacity:.56;transition:transform .8s,opacity .4s}.dp-category:hover img{transform:scale(1.04);opacity:.72}.dp-category:after{content:'';position:absolute;inset:35% 0 0;background:linear-gradient(transparent,rgba(18,10,10,.76))}.dp-category-copy{position:relative;z-index:1}.dp-category-copy span{font-size:8px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold-light)}.dp-category-copy h3{font:500 clamp(38px,5vw,58px)/.95 var(--serif);margin:9px 0 14px}
        .dp-shop{background:#eee8de;padding-top:88px}.dp-shop .dp-section-heading{margin-bottom:27px}.dp-filters{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 30px}.dp-filters button{padding:10px 14px;border:1px solid rgba(67,45,39,.25);background:transparent;color:#5f534b;font-size:8px;letter-spacing:.13em;text-transform:uppercase;transition:background .2s,color .2s,border-color .2s}.dp-filters button[aria-pressed=true],.dp-filters button:hover{background:var(--wine);border-color:var(--wine);color:var(--ivory)}
        .dp-empty{padding:55px 20px;text-align:center;border:1px solid var(--line);color:var(--muted);grid-column:1/-1}.dp-empty h3{font:600 28px var(--serif);color:var(--wine);margin:0 0 7px}
        .dp-saved{background:var(--ivory-deep);padding:78px 6.5%}.dp-saved-inner{max-width:1450px;margin:auto}.dp-saved-list{display:flex;gap:12px;flex-wrap:wrap;margin-top:22px}.dp-saved-chip{display:flex;align-items:center;gap:10px;border:1px solid var(--line);padding:8px 12px;background:var(--ivory);font:600 16px var(--serif);color:var(--wine)}.dp-saved-chip button{border:0;background:none;padding:2px;display:grid;place-items:center}
        .dp-footer{background:#24191b;color:var(--ivory);padding:64px 7% 30px}.dp-footer-top{max-width:1400px;margin:auto;display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:38px}.dp-footer-brand{font:500 38px/.96 var(--serif);color:var(--gold-light)}.dp-footer p{color:rgba(245,240,231,.62);font-size:12px;line-height:1.8;max-width:360px}.dp-footer h3{font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold-light);font-weight:500;margin:8px 0 18px}.dp-footer a{display:block;margin:10px 0;font-size:11px;color:rgba(245,240,231,.75)}.dp-footer-bottom{max-width:1400px;margin:50px auto 0;padding-top:18px;border-top:1px solid rgba(245,240,231,.15);display:flex;justify-content:space-between;gap:20px;color:rgba(245,240,231,.5);font-size:8px;letter-spacing:.12em;text-transform:uppercase}
        .dp-overlay{position:fixed;inset:0;z-index:80;background:rgba(24,15,17,.48);display:flex;justify-content:flex-end}.dp-panel{width:min(480px,100%);height:100%;background:var(--ivory);padding:30px clamp(22px,5vw,42px);overflow:auto;animation:dp-in .25s ease both}.dp-panel-head{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:18px}.dp-panel-head h2{font:500 36px var(--serif);color:var(--wine);margin:0}.dp-close{border:0;background:none;padding:8px}.dp-search-input{width:100%;margin:22px 0;padding:14px 2px;border:0;border-bottom:1px solid var(--gold);background:transparent;outline:none;color:var(--charcoal);font-size:14px}.dp-results{display:grid;gap:12px}.dp-result{display:grid;grid-template-columns:74px 1fr auto;align-items:center;gap:14px;border-bottom:1px solid var(--line);padding:10px 0}.dp-result img{width:74px;height:78px;object-fit:contain;background:#eee8de;mix-blend-mode:multiply}.dp-result h3{font:700 18px/1.05 var(--serif);color:var(--wine);margin:0 0 5px}.dp-result p{font-size:9px;color:var(--muted);margin:0}.dp-bag-note{margin:22px 0;background:#eee8de;padding:15px;font-size:11px;line-height:1.7;color:#625a53}
        @keyframes dp-in{from{opacity:.7;transform:translateX(12px)}to{opacity:1;transform:none}}
        @media(max-width:900px){.dp-header-inner{padding:0 4%;height:72px}.dp-nav{gap:15px}.dp-nav a{font-size:9px}.dp-brand strong{font-size:26px}.dp-tools{gap:12px}.dp-tools .dp-label{display:none}.dp-hero,.dp-hero-image{min-height:520px}.dp-hero-image img{min-height:520px}.dp-hero-copy{padding:28px 32px}.dp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:36px 18px}.dp-category{min-height:330px}.dp-footer-top{grid-template-columns:1.3fr 1fr 1fr;}.dp-footer-top>div:first-child{grid-column:1/-1}}
        @media(max-width:767px){.dp-announcement{font-size:8px;min-height:30px}.dp-header-inner{height:68px;grid-template-columns:40px 1fr auto;padding:0 15px}.dp-menu{display:inline-flex;border:0;background:none;padding:8px}.dp-nav{display:none}.dp-brand{justify-self:start}.dp-brand strong{font-size:23px}.dp-brand span{font-size:7px}.dp-tools{gap:6px}.dp-tools .dp-icon{padding:7px}.dp-hero{grid-template-columns:1fr;min-height:0}.dp-hero-image{min-height:0;height:112vw;max-height:620px}.dp-hero-image img{min-height:0}.dp-hero-copy{min-height:380px;padding:27px 23px 23px}.dp-hero-center{padding:33px 0}.dp-hero h1{font-size:clamp(61px,15vw,88px)}.dp-hero-description{font-size:13px}.dp-hero-bottom{gap:10px}.dp-dots{margin-right:0}.dp-intro{padding:68px 23px 55px;grid-template-columns:1fr;gap:25px}.dp-intro h2{font-size:55px}.dp-intro-copy{font-size:14px}.dp-section{padding:56px 18px 64px}.dp-section-heading{align-items:flex-start;flex-direction:column;margin-bottom:23px}.dp-section-title{font-size:49px}.dp-grid{gap:34px 12px}.dp-product-meta{display:block}.dp-product-meta h3{font-size:19px}.dp-price{display:block;padding-top:8px}.dp-description{font-size:10px}.dp-wish{width:34px;height:34px}.dp-chapter{padding:60px 23px;grid-template-columns:1fr;gap:28px}.dp-chapter h2{font-size:60px}.dp-chapter-image{height:380px}.dp-categories{grid-template-columns:1fr;gap:13px}.dp-category{min-height:105vw;max-height:500px;padding:22px}.dp-shop{padding-top:61px}.dp-shop .dp-section-heading{align-items:flex-start}.dp-saved{padding:58px 19px}.dp-footer{padding:50px 22px 22px}.dp-footer-top{grid-template-columns:1fr 1fr;gap:25px}.dp-footer-top>div:first-child{grid-column:1/-1}.dp-footer-bottom{margin-top:35px;flex-direction:column}.dp-mobile-nav{position:absolute;top:100%;left:0;right:0;background:var(--ivory);border-bottom:1px solid var(--line);padding:10px 20px 18px;display:grid;gap:0}.dp-mobile-nav a{padding:13px 0;border-bottom:1px solid var(--line);font-size:10px;letter-spacing:.14em;text-transform:uppercase}.dp-empty{padding:35px 14px}}
        @media(max-width:390px){.dp-brand strong{font-size:20px}.dp-tools{gap:1px}.dp-grid{grid-template-columns:1fr}.dp-product-image{aspect-ratio:1/1}.dp-description{font-size:11px}.dp-dots{gap:3px}.dp-dots button{width:26px}}
        @media(prefers-reduced-motion:reduce){.dd-premium *,.dd-premium *:before,.dd-premium *:after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
      `}</style>

      <div className="dp-announcement">A considered collection · Dazzling Darlings Atelier</div>
      <header className="dp-header">
        <div className="dp-header-inner">
          <nav className="dp-nav" aria-label="Main navigation">
            <a href="#collection">Shop all</a><a href="#categories">Earrings</a><a href="#categories">Bracelets</a>
          </nav>
          <button className="dp-menu" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          <a className="dp-brand" href="#" aria-label="Dazzling Darlings home"><strong>Dazzling Darlings</strong><span>Jewellery atelier · India</span></a>
          <div className="dp-tools">
            <button className="dp-icon" type="button" onClick={() => { setSearchOpen(true); setQuery(''); }} aria-label="Search pieces"><Search size={18} strokeWidth={1.5} /><span className="dp-label">Search</span></button>
            <button className="dp-icon" type="button" onClick={() => document.getElementById('wishlist')?.scrollIntoView({ behavior: 'smooth' })} aria-label={`Wishlist, ${saved.length} saved`}><Heart size={18} strokeWidth={1.5} /><span className="dp-label">Saved{saved.length ? ` · ${saved.length}` : ''}</span></button>
            <button className="dp-icon" type="button" onClick={() => setBagOpen(true)} aria-label={`Open bag preview, ${bagItems.length} items`}><ShoppingBag size={18} strokeWidth={1.5} /><span className="dp-label">Bag {bagItems.length > 0 ? `· ${bagItems.length}` : '· 0'}</span></button>
          </div>
        </div>
        {menuOpen && <nav className="dp-mobile-nav" aria-label="Mobile navigation" onClick={() => setMenuOpen(false)}><a href="#collection">Shop all pieces</a><a href="#categories">Earrings</a><a href="#categories">Bracelets</a><a href="#atelier">The atelier</a><a href="#wishlist">Your wishlist</a></nav>}
      </header>

      <main>
        <section className="dp-hero" aria-label="Campaign">
          <div className="dp-hero-image" style={{ '--campaign-pos': activeCampaign.pos } as CSSProperties}>
            <img key={activeCampaign.src} src={activeCampaign.src} alt={activeCampaign.alt} fetchPriority="high" />
            <span className="dp-image-label">Campaign cut · {activeCampaign.title}</span>
          </div>
          <div className="dp-hero-copy">
            <div className="dp-hero-top"><span>Dazzling Darlings · The atelier edit</span><span>{activeCampaign.number} / 03</span></div>
            <div className="dp-hero-center" aria-live="polite">
              <span className="dp-kicker">Jewellery, with a point of view</span>
              <h1><span>{activeCampaign.line1}</span><em>{activeCampaign.line2}</em></h1>
              <p className="dp-hero-description">For the woman who chooses her jewellery first—and lets the rest of the look follow.</p>
              <a className="dp-cta" href="#collection">Discover the collection <ArrowRight size={15} /></a>
            </div>
            <div className="dp-hero-bottom">
              <span className="dp-hero-count">{activeCampaign.number} <small>— {activeCampaign.title}</small></span>
              <div className="dp-dots" role="group" aria-label="Choose campaign cut">{campaign.map((item, index) => <button type="button" key={item.number} aria-current={index === slide} aria-label={`Show campaign ${item.title}`} onClick={() => goToSlide(index)}>{item.number}</button>)}</div>
              <div className="dp-hero-controls"><button type="button" aria-label="Previous campaign cut" onClick={() => goToSlide(slide - 1)}><ChevronLeft size={18} /></button><button type="button" aria-label="Next campaign cut" onClick={() => goToSlide(slide + 1)}><ChevronRight size={18} /></button></div>
            </div>
          </div>
        </section>
        <div className="dp-note">AI campaign imagery shown separately · Catalogue imagery is owner-supplied product photography</div>

        <section className="dp-intro" id="atelier">
          <div><div className="dp-rule">An independent jewellery atelier</div><h2>Made to be<br />remembered.</h2></div>
          <div className="dp-intro-copy"><p>Dazzling Darlings is for women who know a piece can set the whole tone. Begin with the curve of an earring, the weight of a cuff, the small detail you keep returning to.</p><p>Each photograph in this edit comes from the atelier’s own catalogue. We keep the focus on the pieces themselves—and let you decide how they become yours.</p></div>
        </section>

        <section className="dp-section" aria-labelledby="edit-heading">
          <div className="dp-section-heading"><div><span className="dp-section-kicker">A curated best-seller edit</span><h2 className="dp-section-title" id="edit-heading">The atelier edit</h2></div><ArrowLink href="#collection">Explore all pieces</ArrowLink></div>
          <div className="dp-grid">{products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} saved={saved.includes(product.handle)} onWishlist={toggleWishlist} onAddToBag={(item) => setBagItems((current) => [...current, item.handle])} />)}</div>
        </section>

        <section className="dp-section" aria-labelledby="recent-heading" style={{ paddingTop: 20 }}>
          <div className="dp-section-heading"><div><span className="dp-section-kicker">A fresh look through the catalogue</span><h2 className="dp-section-title" id="recent-heading">Recent arrivals.</h2></div><ArrowLink href="#collection">See the full edit</ArrowLink></div>
          <div className="dp-grid">{products.slice(8, 12).map((product) => <ProductCard key={product.id} product={product} saved={saved.includes(product.handle)} onWishlist={toggleWishlist} onAddToBag={(item) => setBagItems((current) => [...current, item.handle])} />)}</div>
        </section>

        <section className="dp-chapter">
          <div className="dp-chapter-copy"><span className="dp-section-kicker">An instinct, not an afterthought</span><h2>First the<br />jewellery.</h2><p>Choose the piece that feels like you. Let the clothes arrive second. A simple rule, and a rather lovely way to get dressed.</p><a className="dp-cta" href="#categories">Find your first piece <ArrowRight size={15} /></a></div>
          <div className="dp-chapter-image"><img src="/__mockup/images/dd-campaign-ear-detail.jpg" alt="Dazzling Darlings campaign styling featuring statement earrings" loading="lazy" /></div>
        </section>

        <section className="dp-section" id="categories">
          <div className="dp-section-heading"><div><span className="dp-section-kicker">Start with the detail</span><h2 className="dp-section-title">Choose your point<br />of focus.</h2></div><span className="dp-section-kicker">Two collections · twelve photographed pieces</span></div>
          <div className="dp-categories">
          <div className="dp-category"><img src="/__mockup/images/dd-catalogue-wa60.jpg" alt="" loading="eager" /><div className="dp-category-copy"><span>Two designs in the current catalogue</span><h3>Earrings</h3><a href="#collection" className="dp-arrow-link" onClick={() => setCategory('Earrings')}>Explore earrings <ArrowRight size={15} /></a></div></div>
            <div className="dp-category"><img src="/__mockup/images/dd-catalogue-wa72.jpg" alt="" loading="eager" /><div className="dp-category-copy"><span>Ten designs in the current catalogue</span><h3>Bracelets</h3><a href="#collection" className="dp-arrow-link" onClick={() => setCategory('Bracelets')}>Explore bracelets <ArrowRight size={15} /></a></div></div>
          </div>
        </section>

        <section className="dp-section dp-shop" id="collection" aria-labelledby="collection-heading">
          <div className="dp-section-heading"><div><span className="dp-section-kicker">The full photographed edit</span><h2 className="dp-section-title" id="collection-heading">Find your piece.</h2></div><span className="dp-section-kicker">12 catalogue designs</span></div>
          <div className="dp-filters" role="group" aria-label="Filter collection">{(['All pieces', 'Earrings', 'Bracelets'] as const).map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
          <div className="dp-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} saved={saved.includes(product.handle)} onWishlist={toggleWishlist} onAddToBag={(item) => setBagItems((current) => [...current, item.handle])} />)}{filtered.length === 0 && <div className="dp-empty"><h3>No pieces found</h3><p>Try another search, or return to the complete edit.</p><button className="dp-arrow-link" type="button" onClick={() => { setQuery(''); setCategory('All pieces'); }}>Clear search <ArrowRight size={15} /></button></div>}</div>
          <p className="dp-note" style={{ marginTop: 35, background: 'transparent', color: '#756c64', textAlign: 'left', padding: 0, letterSpacing: '.06em', textTransform: 'none', lineHeight: 1.7 }}>Preview catalogue pricing is shown for design review only. Product details, materials and dimensions are subject to confirmation by the atelier.</p>
        </section>

        <section className="dp-saved" id="wishlist">
          <div className="dp-saved-inner"><span className="dp-section-kicker">Keep close</span><h2 className="dp-section-title">Your saved pieces.</h2>{savedProducts.length ? <div className="dp-saved-list">{savedProducts.map((product) => <span className="dp-saved-chip" key={product.handle}>{product.name}<button type="button" aria-label={`Remove ${product.name} from wishlist`} onClick={() => toggleWishlist(product)}><X size={13} /></button></span>)}</div> : <p style={{ color: '#756c64', margin: '13px 0 0' }}>Tap the heart on a piece to keep it here for later.</p>}</div>
        </section>
      </main>

      <footer className="dp-footer">
        <div className="dp-footer-top">
          <div><div className="dp-footer-brand">Dazzling<br />Darlings</div><p>An independent jewellery atelier for women who start with the details. A visual storefront prototype; catalogue pricing is for preview only.</p></div>
          <div><h3>Explore</h3><a href="#collection">All pieces</a><a href="#categories">Earrings</a><a href="#categories">Bracelets</a><a href="#atelier">The atelier</a></div>
          <div><h3>Your edit</h3><a href="#wishlist">Saved pieces</a><button type="button" onClick={() => setSearchOpen(true)} style={{ border: 0, background: 'none', color: 'rgba(245,240,231,.75)', padding: 0, margin: '10px 0', fontSize: 11 }}>Search the collection</button></div>
          <div><h3>Atelier note</h3><p>Product information shown here is limited to what is supplied in the catalogue. Materials and measurements are not inferred.</p></div>
        </div>
        <div className="dp-footer-bottom"><span>© Dazzling Darlings · Preview storefront</span><span>Made for the love of adornment</span></div>
      </footer>

      {searchOpen && <div className="dp-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}><section className="dp-panel" role="dialog" aria-modal="true" aria-labelledby="search-heading"><div className="dp-panel-head"><h2 id="search-heading">Find a piece</h2><button className="dp-close" type="button" aria-label="Close search" onClick={() => setSearchOpen(false)}><X size={20} /></button></div><label className="dp-search-input-label" htmlFor="dp-search">Search the atelier edit</label><input className="dp-search-input" id="dp-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try earrings or cuff" autoFocus /><div className="dp-results">{searchResults.slice(0, 6).map((product) => <a className="dp-result" key={product.handle} href="#collection" onClick={() => { setSearchOpen(false); setCategory(product.type); }}><img src={`/__mockup/images/dd-catalogue-${product.image}.jpg`} alt="" /><div><h3>{product.name}</h3><p>{product.type} · {product.finish}</p></div><span>{money(product.price)}</span></a>)}{searchResults.length === 0 && <div className="dp-empty"><h3>No match just yet</h3><p>Try “earrings”, “bracelet” or a piece name.</p></div>}</div></section></div>}
      {bagOpen && <div className="dp-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setBagOpen(false); }}><section className="dp-panel" role="dialog" aria-modal="true" aria-labelledby="bag-heading"><div className="dp-panel-head"><h2 id="bag-heading">Your bag preview</h2><button className="dp-close" type="button" aria-label="Close bag preview" onClick={() => setBagOpen(false)}><X size={20} /></button></div><div className="dp-bag-note">This is a visual prototype only. No checkout or purchase is available.</div>{bagItems.length ? <div className="dp-results">{bagItems.map((handle) => { const product = products.find((item) => item.handle === handle); return product ? <div className="dp-result" key={handle}><img src={`/__mockup/images/dd-catalogue-${product.image}.jpg`} alt="" /><div><h3>{product.name}</h3><p>{product.type} · Preview price {money(product.price)}</p></div><button className="dp-close" aria-label={`Remove ${product.name} from bag preview`} type="button" onClick={() => setBagItems((current) => current.filter((item) => item !== handle))}><X size={15} /></button></div> : null; })}</div> : <div className="dp-empty"><h3>Your edit begins here</h3><p>Browse the catalogue and add a piece to this bag preview.</p><button type="button" className="dp-arrow-link" onClick={() => { setBagOpen(false); document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }); }}>Explore the collection <ArrowRight size={15} /></button></div>}</section></div>}
    </div>
  );
}
