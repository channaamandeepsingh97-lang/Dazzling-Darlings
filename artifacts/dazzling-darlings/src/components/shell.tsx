import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ChevronDown, Heart, Menu, Minus, Plus, Search, ShoppingBag, User, X } from 'lucide-react';
import { useSubscribeNewsletter } from '@workspace/api-client-react';
import { JewelArt } from '@/components/jewel-art';
import { HandleMedia } from '@/components/product-media';
import { inr, stackSaving, useStore } from '@/lib/store';
import { brandClaims } from '@/config/brand-claims';

const SHOP_CATEGORIES = [
  { href: '/collections/earrings', label: 'Earrings', kind: 'studs', note: 'The finishing touch' },
  { href: '/collections/necklaces', label: 'Necklaces', kind: 'necklace', note: 'Close to the heart' },
  { href: '/collections/bracelets', label: 'Bracelets', kind: 'bracelet', note: 'Made to move' },
  { href: '/collections/rings', label: 'Rings', kind: 'ring', note: 'A little detail' },
  { href: '/collections/handchains', label: 'Handchains', kind: 'handchain', note: 'From wrist to hand' },
];
const SECONDARY_NAV = [{ href: '/journal', label: 'Journal' }];

export function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const { setCartOpen } = useStore();

  useEffect(() => {
    setMenu(false);
    setSearch(false);
    setCartOpen(false);
    window.scrollTo(0, 0);
  }, [location, setCartOpen]);

  return (
    <div className="flex min-h-[100dvh] flex-col bg-background text-foreground">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-foreground focus:p-3 focus:text-background">Skip to content</a>
      <Header location={location} onMenu={() => setMenu(true)} onSearch={() => setSearch(true)} />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <MobileMenu open={menu} onClose={() => setMenu(false)} />
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
      <CartDrawer />
    </div>
  );
}

function Header({ location, onMenu, onSearch }: { location: string; onMenu: () => void; onSearch: () => void }) {
  const { count, wishlist, setCartOpen } = useStore();
  const shopMenuRef = useRef<HTMLDivElement>(null);
  const [shopMenuPinned, setShopMenuPinned] = useState(false);
  const [shopMenuHovered, setShopMenuHovered] = useState(false);
  const [shopMenuFocused, setShopMenuFocused] = useState(false);
  const shopMenuVisible = shopMenuPinned || shopMenuHovered || shopMenuFocused;

  useEffect(() => {
    setShopMenuPinned(false);
  }, [location]);

  useEffect(() => {
    if (!shopMenuPinned) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!shopMenuRef.current?.contains(event.target as Node)) setShopMenuPinned(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [shopMenuPinned]);

  return (
    <header className="sticky top-0 z-40 border-b hairline bg-background/95 backdrop-blur-sm">
      <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 md:h-20 md:px-10">
        <nav className="flex items-center gap-7" aria-label="Primary">
          <Link href="/" aria-current={location === '/' ? 'page' : undefined} className="link-underline eyebrow hidden pb-1 text-[10px] lg:inline" data-testid="link-nav-home">Home</Link>
          <button className="lg:hidden" onClick={onMenu} aria-label="Open menu" data-testid="button-menu">
            <Menu className="h-5 w-5" strokeWidth={1.2} />
          </button>
          <div
            ref={shopMenuRef}
            className={`shop-mega relative hidden lg:block ${shopMenuPinned ? 'is-open' : ''}`}
            onMouseEnter={() => setShopMenuHovered(true)}
            onMouseLeave={() => setShopMenuHovered(false)}
            onFocusCapture={() => setShopMenuFocused(true)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setShopMenuFocused(false);
            }}
          >
            <button
              type="button"
              aria-haspopup="true"
              aria-controls="shop-all-mega-menu"
              aria-expanded={shopMenuVisible}
              onClick={() => setShopMenuPinned((open) => !open)}
              className="link-underline eyebrow inline-flex items-center gap-1 pb-1 text-[10px]"
              data-testid="button-nav-shop-all"
            >
              Shop all <ChevronDown className="shop-mega-chevron h-3 w-3 transition-transform" aria-hidden="true" />
            </button>
            <div
              id="shop-all-mega-menu"
              className="shop-mega-panel absolute left-0 top-full z-50 w-[min(92vw,960px)] border border-[rgba(107,26,51,.18)] bg-[#FBF8F2] p-5 shadow-[0_18px_48px_rgba(35,19,18,.14)] md:p-7"
            >
              <div className="mb-5 flex items-end justify-between gap-5 border-b border-[rgba(107,26,51,.16)] pb-4">
                <div>
                  <p className="eyebrow text-[9px] text-[#6B1A33]">Find your detail</p>
                  <p className="mt-2 font-serif text-2xl text-[#332522]">The jewellery edit</p>
                </div>
                <Link href="/collections/all" className="link-underline eyebrow pb-1 text-[9px] text-[#6B1A33]" data-testid="link-mega-all-pieces">View all pieces</Link>
              </div>
              <nav className="grid grid-cols-5 gap-3" aria-label="Shop categories">
                {SHOP_CATEGORIES.map((category, index) => (
                  <Link
                    key={category.href}
                    href={category.href}
                    className="category-mega-card group/category block min-w-0"
                    data-testid={`link-mega-category-${category.label.toLowerCase()}`}
                  >
                    <div className="aspect-[4/5] overflow-hidden bg-[#F1F1EF] transition-colors group-hover/category:bg-[#eee5db]">
                      <JewelArt
                        kind={category.kind}
                        finish="Gold tone"
                        label={`${category.label} jewellery illustration`}
                        className="h-full w-full transition-transform duration-500 group-hover/category:scale-105"
                      />
                    </div>
                    <span className="mt-3 block font-serif text-lg leading-tight text-[#6B1A33]">{category.label}</span>
                    <span className="mt-1 block text-[9px] uppercase tracking-[.13em] text-[#756963]">{category.note}</span>
                    <span className="sr-only">, category {index + 1} of {SHOP_CATEGORIES.length}</span>
                  </Link>
                ))}
              </nav>
            </div>
          </div>
          {SECONDARY_NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={location === n.href ? 'page' : undefined} className="link-underline eyebrow hidden pb-1 text-[10px] lg:inline" data-testid={`link-nav-${n.label.toLowerCase().replace(/ /g, '-')}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/" className="text-center leading-none" data-testid="link-home">
          <span className="brand-wordmark block text-[1.2rem] md:text-[1.6rem]">Dazzling Darlings</span>
          <span className="eyebrow mt-1 hidden text-[8px] text-muted-foreground md:block">Jewellery atelier · India</span>
        </Link>
        <div className="flex items-center justify-end gap-4 md:gap-6">
          <button onClick={onSearch} aria-label="Search" data-testid="button-search"><Search className="h-[18px] w-[18px]" strokeWidth={1.2} /></button>
          <Link href="/account" aria-label="Account" className="hidden md:block" data-testid="link-account"><User className="h-[18px] w-[18px]" strokeWidth={1.2} /></Link>
          <Link href="/wishlist" aria-label="Wishlist" className="relative" data-testid="link-wishlist">
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.2} />
            {wishlist.length > 0 && <span className="absolute -right-2 -top-1.5 text-[9px] tabular-nums">{wishlist.length}</span>}
          </Link>
          <button onClick={() => setCartOpen(true)} aria-label={`Open bag, ${count} items`} className="relative" data-testid="button-cart">
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.2} />
            <span className="absolute -right-2.5 -top-1.5 text-[9px] tabular-nums" data-testid="text-cart-count">{count}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function Panel({ open, onClose, side, label, children }: { open: boolean; onClose: () => void; side: 'left' | 'right'; label: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', k);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-foreground/30 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`} onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={label} className={`absolute top-0 flex h-full w-full max-w-[440px] flex-col bg-background transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${side === 'right' ? 'right-0 border-l' : 'left-0 border-r'} hairline ${open ? 'translate-x-0' : side === 'right' ? 'translate-x-full' : '-translate-x-full'}`}>
        {open && children}
      </aside>
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Panel open={open} onClose={onClose} side="left" label="Menu">
      <div className="flex h-16 items-center justify-between border-b hairline px-5">
        <span className="eyebrow">Menu</span>
        <button onClick={onClose} aria-label="Close menu" data-testid="button-close-menu"><X className="h-5 w-5" strokeWidth={1.2} /></button>
      </div>
      <nav className="flex-1 overflow-y-auto px-5 py-8">
        <Link href="/" className="fade-in block border-b hairline py-4 font-display text-3xl" data-testid="link-mobile-home">Home</Link>
        <details className="group/mobile-shop border-b hairline">
          <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-display text-3xl" data-testid="button-mobile-shop-categories">
            Shop all
            <ChevronDown className="h-5 w-5 transition-transform group-open/mobile-shop:rotate-180" aria-hidden="true" />
          </summary>
          <div className="pb-4 pl-3">
            <Link href="/collections/all" className="block border-t hairline py-3 text-sm text-muted-foreground" data-testid="link-mobile-all-pieces">All pieces</Link>
            {SHOP_CATEGORIES.map((category) => (
              <Link key={category.href} href={category.href} className="flex items-center justify-between border-t hairline py-3 font-serif text-xl" data-testid={`link-mobile-category-${category.label.toLowerCase()}`}>
                {category.label}<span className="text-xs text-muted-foreground" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </details>
        {[
          ...SECONDARY_NAV,
          { href: '/wishlist', label: 'Wishlist' },
          { href: '/account', label: 'Account' },
        ].map((n, i) => (
          <Link key={n.href} href={n.href} className="fade-in font-display block border-b hairline py-4 text-3xl" style={{ animationDelay: `${i * 50}ms` }} data-testid={`link-mobile-${n.label.toLowerCase().replace(/ /g, '-')}`}>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="border-t hairline px-5 py-5 text-xs text-muted-foreground">
        <Link href="/pages/about" className="mr-5">About</Link>
        <Link href="/pages/contact" className="mr-5">Contact</Link>
        <Link href="/pages/faq">FAQ</Link>
      </div>
    </Panel>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [, navigate] = useLocation();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/collections/all${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
    onClose();
  };
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-background/97 fade-in" role="dialog" aria-modal="true" aria-label="Search">
      <div className="mx-auto max-w-3xl px-6 pt-24 md:pt-40">
        <div className="flex justify-between">
          <p className="eyebrow text-muted-foreground">Search the atelier</p>
          <button onClick={onClose} aria-label="Close search" data-testid="button-close-search"><X className="h-5 w-5" strokeWidth={1.2} /></button>
        </div>
        <form onSubmit={submit} className="mt-8 flex items-end gap-4 border-b border-foreground pb-3">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && onClose()} placeholder="Hoops, pearls, a gift for her..." className="font-display w-full bg-transparent text-3xl outline-none placeholder:text-muted-foreground/60 md:text-5xl" data-testid="input-search" />
          <button type="submit" className="eyebrow" data-testid="button-search-submit">Find</button>
        </form>
        <div className="mt-8 flex flex-wrap gap-2">
          {['Cuff', 'Bangle', 'Bracelet', 'Earrings', 'Studs'].map((t) => (
            <button key={t} onClick={() => { navigate(`/collections/all?q=${encodeURIComponent(t)}`); onClose(); }} className="border hairline px-4 py-2 text-xs transition-colors hover:border-foreground" data-testid={`button-search-suggest-${t}`}>{t}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CartLines({ compact = false }: { compact?: boolean }) {
  const { cart, updateQty, removeLine } = useStore();
  return (
    <ul className="divide-y divide-[var(--hair)]">
      {cart.map((l) => (
        <li key={l.key} className="flex gap-4 py-5" data-testid={`row-cart-${l.key}`}>
          <Link href={`/products/${l.handle}`} className={`${compact ? 'w-20' : 'w-24 md:w-28'} shrink-0`}>
            <div className="aspect-[4/5] border hairline"><HandleMedia handle={l.handle} imageKind={l.imageKind} finish={l.finish} name={l.name} /></div>
          </Link>
          <div className="flex flex-1 flex-col">
            <div className="flex justify-between gap-3">
              <div>
                <Link href={`/products/${l.handle}`} className="product-title font-display text-xl leading-tight">{l.name}</Link>
                <p className="mt-1 text-[11px] uppercase tracking-[.16em] text-muted-foreground">
                  {l.finish}{l.size ? ` · Size ${l.size}` : ''}{l.stackId ? ' · Stack' : ''}
                </p>
              </div>
              <p className="text-sm tabular-nums">{inr(l.price * l.qty)}</p>
            </div>
            <div className="mt-auto flex items-center justify-between pt-3">
              <div className="flex items-center border hairline">
                <button className="grid h-8 w-8 place-items-center" onClick={() => updateQty(l.key, l.qty - 1)} aria-label="Decrease quantity" data-testid={`button-decrease-${l.key}`}><Minus className="h-3 w-3" /></button>
                <span className="w-7 text-center text-sm tabular-nums" data-testid={`text-qty-${l.key}`}>{l.qty}</span>
                <button className="grid h-8 w-8 place-items-center" onClick={() => updateQty(l.key, l.qty + 1)} aria-label="Increase quantity" data-testid={`button-increase-${l.key}`}><Plus className="h-3 w-3" /></button>
              </div>
              <button onClick={() => removeLine(l.key)} className="link-underline text-[11px] uppercase tracking-[.16em] text-muted-foreground" data-testid={`button-remove-${l.key}`}>Remove</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Totals() {
  const { cart, subtotal } = useStore();
  const saving = stackSaving(cart, brandClaims.bundle.previewDiscountPercent);
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between"><dt>Subtotal (sample)</dt><dd className="tabular-nums" data-testid="text-subtotal">{inr(subtotal)}</dd></div>
      {saving > 0 && (
        <div className="flex justify-between text-muted-foreground"><dt>Stack saving (preview, unconfirmed)</dt><dd className="tabular-nums">-{inr(saving)}</dd></div>
      )}
      <div className="flex justify-between text-muted-foreground"><dt>Shipping</dt><dd>To be confirmed</dd></div>
      <div className="flex justify-between border-t hairline pt-3 text-base"><dt>Estimated total</dt><dd className="tabular-nums" data-testid="text-total">{inr(subtotal - saving)}</dd></div>
    </dl>
  );
}

function CartDrawer() {
  const { cartOpen, setCartOpen, cart, count } = useStore();
  const close = () => setCartOpen(false);
  return (
    <Panel open={cartOpen} onClose={close} side="right" label="Your bag">
      <div className="flex h-16 items-center justify-between border-b hairline px-6">
        <span className="eyebrow">Your bag · {count}</span>
        <button onClick={close} aria-label="Close bag" data-testid="button-close-cart"><X className="h-5 w-5" strokeWidth={1.2} /></button>
      </div>
      {cart.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
          <div className="w-28 opacity-80"><div className="aspect-[4/5]"><JewelArt kind="ring" finish="Gold tone" /></div></div>
          <p className="font-display mt-6 text-3xl">An empty bag, for now.</p>
          <p className="mt-2 text-sm text-muted-foreground">Begin with a single piece, or build a stack of three.</p>
          <Link href="/collections/all" className="btn-ink mt-8" data-testid="link-cart-shop">Browse the edit</Link>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-6"><CartLines compact /></div>
          <div className="border-t hairline px-6 py-6">
            <Totals />
            <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">Prices are samples. Checkout opens once payments are set up; your bag is saved on this device.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link href="/cart" className="btn-line" data-testid="link-view-cart">View bag</Link>
              <Link href="/checkout" className="btn-ink" data-testid="link-checkout">Checkout</Link>
            </div>
          </div>
        </>
      )}
    </Panel>
  );
}

export function Newsletter({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState('');
  const sub = useSubscribeNewsletter();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Please enter a valid email address.');
    if (!consent) return setErr('Please confirm you would like to hear from us.');
    sub.mutate({ data: { email, consent: true } }, { onError: () => setErr('Something went wrong. Please try again.') });
  };
  if (sub.isSuccess)
    return <p className="font-display text-2xl fade-in" data-testid="text-newsletter-success">{sub.data.message}</p>;
  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div className="flex items-end gap-4">
        <label className="sr-only" htmlFor="nl-email">Email</label>
        <input id="nl-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" className={`field ${dark ? 'border-white/25 text-background placeholder:text-background/50 focus:border-background' : ''}`} data-testid="input-newsletter-email" />
        <button type="submit" disabled={sub.isPending} className="eyebrow whitespace-nowrap pb-3" data-testid="button-newsletter-submit">{sub.isPending ? 'Sending' : 'Subscribe'}</button>
      </div>
      <label className={`mt-4 flex items-start gap-3 text-xs ${dark ? 'text-background/70' : 'text-muted-foreground'}`}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-current" data-testid="checkbox-newsletter-consent" />
        I agree to receive occasional letters about new pieces. Unsubscribe any time.
      </label>
      {err && <p className="mt-3 text-xs" role="alert" data-testid="text-newsletter-error">{err}</p>}
    </form>
  );
}

function Footer() {
  const cols = [
    { t: 'Shop', l: [['/collections/all', 'All pieces'], ['/collections/earrings', 'Earrings'], ['/collections/necklaces', 'Necklaces'], ['/collections/bracelets', 'Bracelets'], ['/collections/rings', 'Rings'], ['/collections/handchains', 'Handchains'], ['/pages/gifting', 'Gifting']] },
    { t: 'Atelier', l: [['/pages/about', 'About'], ['/journal', 'Journal'], ['/pages/care', 'Care']] },
    { t: 'Help', l: [['/pages/faq', 'FAQ'], ['/pages/shipping', 'Shipping'], ['/pages/contact', 'Contact'], ['/pages/privacy', 'Privacy'], ['/pages/terms', 'Terms']] },
  ];
  return (
    <footer className="site-footer on-dark mt-32 border-t-2 border-white/50">
      <div className="mx-auto grid max-w-[1440px] gap-14 px-5 py-20 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <div className="mt-8 max-w-md"><Newsletter dark /></div>
        </div>
        {cols.map((c) => (
          <div key={c.t}>
            <p className="eyebrow text-background/50">{c.t}</p>
            <ul className="mt-6 space-y-3 text-sm">
              {c.l.map(([h, n]) => (
                <li key={h}><Link href={h} className="link-underline" data-testid={`link-footer-${n.toLowerCase().replace(/ /g, '-')}`}>{n}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </footer>
  );
}
