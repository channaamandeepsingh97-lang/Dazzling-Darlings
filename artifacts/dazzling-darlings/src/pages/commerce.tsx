import { useMemo } from 'react';
import { Link } from 'wouter';
import { Lock } from 'lucide-react';
import { useGetCatalogue } from '@workspace/api-client-react';
import { CartLines, Newsletter, Totals } from '@/components/shell';
import { JewelArt } from '@/components/jewel-art';
import { GridSkeleton, LoadError, ProductCard } from '@/components/product-card';
import { useStore } from '@/lib/store';
import { useReveal, useSeo } from '@/lib/site';

function PageHead({ kicker, title }: { kicker: string; title: string }) {
  return (
    <header className="border-b hairline pb-10 pt-16 md:pt-24">
      <p className="eyebrow text-muted-foreground">{kicker}</p>
      <h1 className="font-display fade-in mt-5 text-6xl md:text-8xl">{title}</h1>
    </header>
  );
}

function Empty({ title, line, kind }: { title: string; line: string; kind: string }) {
  return (
    <div className="flex flex-col items-center py-24 text-center" data-testid="status-empty">
      <div className="w-32"><div className="aspect-[4/5] border hairline"><JewelArt kind={kind} finish="Silver tone" /></div></div>
      <p className="font-display mt-8 text-4xl">{title}</p>
      <p className="mt-3 text-sm text-muted-foreground">{line}</p>
      <Link href="/collections/all" className="btn-ink mt-8" data-testid="link-empty-shop">Browse the edit</Link>
    </div>
  );
}

export function CartPage() {
  useSeo('Your bag', 'Review the pieces in your Dazzling Darlings bag. Sample prices; checkout coming soon.');
  const { cart, clearCart } = useStore();
  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10">
      <PageHead kicker="Saved on this device" title="Your bag" />
      {cart.length === 0 ? <Empty title="Nothing here yet." line="Pieces you add will wait for you here." kind="hoops" /> : (
        <div className="grid gap-14 pt-6 md:grid-cols-[1fr_380px]">
          <div>
            <CartLines />
            <button onClick={clearCart} className="link-underline mt-4 text-[11px] uppercase tracking-[.16em] text-muted-foreground" data-testid="button-clear-cart">Clear bag</button>
          </div>
          <aside className="border border-foreground p-6 md:sticky md:top-28 md:self-start">
            <p className="eyebrow mb-5">Summary</p>
            <Totals />
            <Link href="/checkout" className="btn-ink mt-6 w-full" data-testid="link-cart-checkout">Continue to checkout</Link>
            <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">Sample prices. Shipping, taxes and payment options will be confirmed before checkout opens.</p>
          </aside>
        </div>
      )}
    </div>
  );
}

export function CheckoutPage() {
  useSeo('Checkout coming soon', 'Checkout at Dazzling Darlings opens once payments are set up. No orders are taken during the preview.');
  const { count } = useStore();
  return (
    <div className="mx-auto max-w-3xl px-5 py-24 text-center md:py-32">
      <Lock className="mx-auto h-6 w-6" strokeWidth={1} />
      <p className="eyebrow mt-8 text-muted-foreground">Checkout</p>
      <h1 className="font-display fade-in mt-5 text-6xl leading-[.95] md:text-8xl">Not open, <em>yet.</em></h1>
      <p className="mx-auto mt-8 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
        Payments are not set up, so no order can be placed and nothing will be charged. Your bag {count > 0 ? `(${count} ${count === 1 ? 'piece' : 'pieces'}) ` : ''}stays saved on this device until we open.
      </p>
      <button disabled className="btn-ink mt-10" data-testid="button-place-order">Place order · unavailable</button>
      <div className="mx-auto mt-16 max-w-md border-t hairline pt-10 text-left">
        <p className="font-display text-2xl">Be told when checkout opens.</p>
        <div className="mt-6"><Newsletter /></div>
      </div>
      <Link href="/cart" className="link-underline eyebrow mt-12 inline-block pb-1" data-testid="link-back-cart">Back to bag</Link>
    </div>
  );
}

export function AccountPage() {
  useSeo('Account', 'Customer accounts are not yet connected on the Dazzling Darlings preview.');
  const { count, wishlist } = useStore();
  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10">
      <PageHead kicker="Account" title="Not connected" />
      <div className="grid gap-12 pt-12 md:grid-cols-2">
        <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground">
          Customer accounts are not set up during the preview, so there is no sign in and no order history. Your bag and wishlist are kept in this browser instead.
        </p>
        <div className="grid grid-cols-2 gap-px border hairline bg-[var(--hair)]">
          <Link href="/cart" className="bg-background p-8 transition-colors hover:bg-muted" data-testid="link-account-cart">
            <p className="font-display text-5xl tabular-nums">{count}</p><p className="eyebrow mt-3 text-muted-foreground">In your bag</p>
          </Link>
          <Link href="/wishlist" className="bg-background p-8 transition-colors hover:bg-muted" data-testid="link-account-wishlist">
            <p className="font-display text-5xl tabular-nums">{wishlist.length}</p><p className="eyebrow mt-3 text-muted-foreground">Saved pieces</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function WishlistPage() {
  useSeo('Wishlist', 'Pieces you have saved at Dazzling Darlings, kept on this device.');
  const { wishlist } = useStore();
  const { data, isLoading, isError, refetch } = useGetCatalogue();
  const items = useMemo(() => (data?.products ?? []).filter((p) => wishlist.includes(p.handle)), [data, wishlist]);
  const ref = useReveal<HTMLDivElement>([items]);
  return (
    <div ref={ref} className="mx-auto max-w-[1440px] px-5 md:px-10">
      <PageHead kicker="Saved on this device" title="Wishlist" />
      <div className="pt-12">
        {isLoading ? <GridSkeleton n={4} /> : isError ? <LoadError onRetry={() => refetch()} /> : items.length === 0 ? (
          <Empty title="Nothing saved yet." line="Tap the heart on any piece to keep it here." kind="pearl" />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-14 md:grid-cols-4 md:gap-x-6">
            {items.map((p, i) => <ProductCard key={p.id} p={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  );
}
