import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useParams } from 'wouter';
import { useSendContact } from '@workspace/api-client-react';
import { JewelArt } from '@/components/jewel-art';
import { brandClaims } from '@/config/brand-claims';
import { useSeo } from '@/lib/site';
import NotFound from '@/pages/not-found';

const Pending = ({ children }: { children: ReactNode }) => (
  <span className="border-b border-dashed border-foreground/40">{children}</span>
);

function ClaimRow({ k, c }: { k: string; c: { confirmed: boolean; value: string } }) {
  return (
    <div className="flex justify-between gap-6 border-b hairline py-4">
      <dt>{k}</dt>
      <dd className="text-right text-muted-foreground">{c.confirmed ? c.value : 'Awaiting confirmation'}</dd>
    </div>
  );
}

type Page = { title: string; kicker: string; desc: string; body: ReactNode };

const PAGES: Record<string, Page> = {
  about: {
    title: 'About the atelier',
    kicker: 'Our story',
    desc: 'Dazzling Darlings is an affordable-luxury Indian jewellery boutique for everyday adornment.',
    body: (
      <>
        <p>Dazzling Darlings is being developed around a simple idea: considered jewellery should have a place in everyday life, not just special occasions. Our direction is the space in between: the quiet confidence of fine jewellery, with an accessible approach for the way women in their twenties actually live. This preview explores that direction; final products and prices are still to be confirmed.</p>
        <p>We keep the edit small. Hoops, pearls, fine chains, studs, a ring or two. Each piece is chosen to be worn often and styled many ways, alone or stacked in threes.</p>
        <p>This site is a preview. The pieces you see are illustrated studies with sample prices while we prepare photography and confirm the details that matter. We would rather tell you that plainly than pretend otherwise.</p>
      </>
    ),
  },
  faq: {
    title: 'Questions, answered',
    kicker: 'FAQ',
    desc: 'Answers about the Dazzling Darlings preview, prices, checkout and care.',
    body: (
      <dl className="not-prose divide-y divide-[var(--hair)] border-y hairline">
        {[
          ['Can I place an order today?', 'Not yet. Checkout opens once payments are set up. You can build a bag and wishlist now; both are saved on this device.'],
          ['Are the prices final?', 'No. Every price on this preview is a sample and may change before launch.'],
          ['Are these photographs of the actual pieces?', 'No. Images are original illustrated studies until the atelier uploads its own photography.'],
          ['What metal and finish are the pieces?', 'Materials, plating and finish details are being confirmed and will be published on each product page.'],
          ['Do you ship across India? Is cash on delivery available?', 'Shipping regions, timelines and payment options are not yet confirmed. See our Shipping page for updates.'],
          ['What is your returns policy?', 'Our returns policy is being finalised and will be published before checkout opens.'],
          ['How do I reach you?', 'Use the contact page; we read every message.'],
        ].map(([q, a]) => (
          <div key={q} className="py-6">
            <dt className="font-display text-2xl">{q}</dt>
            <dd className="mt-2 text-muted-foreground">{a}</dd>
          </div>
        ))}
      </dl>
    ),
  },
  care: {
    title: 'Care',
    kicker: 'Keeping things lovely',
    desc: 'Care notes for Dazzling Darlings jewellery. Product-specific guidance awaiting confirmation.',
    body: (
      <>
        <p>Product-specific care guidance {brandClaims.careInstructions.confirmed ? 'is below.' : 'is awaiting confirmation from the atelier and will be published here.'}</p>
        {brandClaims.careInstructions.confirmed && <p>{brandClaims.careInstructions.value}</p>}
        <p>In the meantime, general habits that suit most fashion jewellery: put pieces on last and take them off first; store them separately in a soft pouch; wipe gently with a dry cloth after wear.</p>
        <dl className="not-prose border-t hairline text-sm">
          <ClaimRow k="Base metal" c={brandClaims.baseMetal} />
          <ClaimRow k="Plating type" c={brandClaims.platingType} />
          <ClaimRow k="Plating thickness" c={brandClaims.platingThickness} />
          <ClaimRow k="Water exposure" c={brandClaims.waterResistance} />
          <ClaimRow k="Skin sensitivity" c={brandClaims.hypoallergenic} />
        </dl>
      </>
    ),
  },
  proof: {
    title: 'Proof',
    kicker: 'Awaiting real evidence',
    desc: 'What Dazzling Darlings will verify and publish. No evidence has been published yet.',
    body: (
      <>
        <p>We do not publish reviews, ratings, certifications or material claims until there is real evidence behind them. This page will hold that evidence. Right now, it is honestly empty.</p>
        <div className="not-prose grid gap-px border hairline bg-[var(--hair)] sm:grid-cols-2">
          {['Material and plating documentation', 'Wear testing notes', 'Customer reviews from verified orders', 'Atelier photography of real pieces'].map((t, i) => (
            <div key={t} className="bg-background p-6">
              <p className="eyebrow text-muted-foreground">{String(i + 1).padStart(2, '0')}</p>
              <p className="font-display mt-3 text-2xl">{t}</p>
              <p className="mt-2 text-sm text-muted-foreground">Awaiting real evidence. Nothing published.</p>
            </div>
          ))}
        </div>
        <p>No dates are promised. When something is verified, it will appear here first.</p>
      </>
    ),
  },
  shipping: {
    title: 'Shipping',
    kicker: 'Delivery and returns',
    desc: 'Shipping, delivery and returns details for Dazzling Darlings. Not yet confirmed.',
    body: (
      <>
        <p>Delivery regions, timelines, charges and returns are <Pending>not yet confirmed</Pending>. We will publish them here before checkout opens, and we will not show delivery estimates until they are real.</p>
        <dl className="not-prose border-t hairline text-sm">
          <div className="flex justify-between border-b hairline py-4"><dt>Free shipping threshold</dt><dd className="text-muted-foreground">{brandClaims.shipping.confirmed && brandClaims.shipping.freeShippingThreshold ? `Rs. ${brandClaims.shipping.freeShippingThreshold}` : 'Awaiting confirmation'}</dd></div>
          <div className="flex justify-between border-b hairline py-4"><dt>Cash on delivery</dt><dd className="text-muted-foreground">{brandClaims.shipping.confirmed ? (brandClaims.shipping.codEnabled ? 'Available' : 'Not available') : 'Awaiting confirmation'}</dd></div>
          <div className="flex justify-between border-b hairline py-4"><dt>Returns window</dt><dd className="text-muted-foreground">{brandClaims.shipping.confirmed && brandClaims.shipping.returnsDays ? `${brandClaims.shipping.returnsDays} days` : 'Awaiting confirmation'}</dd></div>
          <ClaimRow k="Warranty" c={brandClaims.warranty} />
        </dl>
      </>
    ),
  },
  gifting: {
    title: 'Gifting',
    kicker: 'For someone else',
    desc: 'How to choose jewellery as a gift from Dazzling Darlings.',
    body: (
      <>
        <p>When you are unsure of size, choose earrings or a necklace. Studs suit almost every wardrobe; a fine pendant can be worn daily. A stack of three makes a considered set, and the Stack Studio lets you compose one before deciding.</p>
        <p>Gift wrapping and personal notes are being planned. We will describe them here once confirmed.</p>
        <div className="not-prose flex flex-wrap gap-3">
          <Link href="/stack-studio" className="btn-ink" data-testid="link-gifting-stack">Compose a gift stack</Link>
          <Link href="/journal/a-gift-that-fits" className="btn-line" data-testid="link-gifting-journal">Read the gifting note</Link>
        </div>
      </>
    ),
  },
  privacy: {
    title: 'Privacy',
    kicker: 'Your information',
    desc: 'How Dazzling Darlings handles your information during the preview.',
    body: (
      <>
        <p>During this preview we collect only what you choose to send: an email address if you subscribe to letters, and your name, email and message if you contact us. We use these solely to reply and to send the letters you asked for.</p>
        <p>Your bag, wishlist and saved stack live in your browser's local storage on this device. They are not sent to us.</p>
        <p>To have your details removed, write to us through the contact page. A full privacy policy will be published before checkout opens.</p>
      </>
    ),
  },
  terms: {
    title: 'Terms',
    kicker: 'The fine print',
    desc: 'Terms of use for the Dazzling Darlings preview site.',
    body: (
      <>
        <p>This is a preview site. Products, prices and images are illustrative samples and do not constitute an offer for sale. No orders can be placed and no payments are taken.</p>
        <p>Full terms of sale, including returns and warranty, will be published before checkout opens.</p>
      </>
    ),
  },
};

function ContactForm() {
  const send = useSendContact();
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.name.trim()) er.name = 'Please tell us your name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Please enter a valid email.';
    if (f.message.trim().length < 10) er.message = 'A few more words, please (10 characters minimum).';
    setErrs(er);
    if (Object.keys(er).length) return;
    send.mutate({ data: { name: f.name.trim(), email: f.email.trim(), message: f.message.trim() } });
  };
  if (send.isSuccess)
    return (
      <div className="fade-in border border-foreground p-10" data-testid="text-contact-success">
        <p className="eyebrow text-muted-foreground">Received</p>
        <p className="font-display mt-4 text-3xl">{send.data.message}</p>
      </div>
    );
  return (
    <form onSubmit={submit} noValidate className="space-y-7">
      {(['name', 'email'] as const).map((k) => (
        <div key={k}>
          <label htmlFor={`c-${k}`} className="eyebrow text-muted-foreground">{k}</label>
          <input id={`c-${k}`} type={k === 'email' ? 'email' : 'text'} maxLength={k === 'name' ? 100 : 254} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="field" data-testid={`input-contact-${k}`} />
          {errs[k] && <p className="mt-2 text-xs" role="alert">{errs[k]}</p>}
        </div>
      ))}
      <div>
        <label htmlFor="c-message" className="eyebrow text-muted-foreground">Message</label>
        <textarea id="c-message" rows={5} maxLength={3000} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className="field" data-testid="input-contact-message" />
        {errs.message && <p className="mt-2 text-xs" role="alert">{errs.message}</p>}
      </div>
      {send.isError && <p className="text-sm" role="alert" data-testid="text-contact-error">Your message could not be sent. Please try again.</p>}
      <button type="submit" disabled={send.isPending} className="btn-ink" data-testid="button-contact-submit">{send.isPending ? 'Sending' : 'Send message'}</button>
    </form>
  );
}

export default function InfoPage() {
  const { slug } = useParams<{ slug: string }>();
  const isContact = slug === 'contact';
  const page = isContact ? { title: 'Contact', kicker: 'Write to us', desc: 'Send a message to the Dazzling Darlings atelier.', body: null } : PAGES[slug];
  useSeo(page ? page.title : 'Page not found', page ? page.desc : 'This page could not be found.');
  if (!page) return <NotFound />;
  return (
    <div className="mx-auto grid max-w-[1440px] gap-14 px-5 pt-16 md:grid-cols-[1fr_1.3fr] md:px-10 md:pt-24">
      <div>
        <p className="eyebrow text-muted-foreground">{page.kicker}</p>
        <h1 className="font-display fade-in mt-5 text-6xl leading-[.95] md:text-8xl" data-testid="text-page-title">{page.title}</h1>
        <div className="mt-12 hidden w-2/3 md:block">
          <div className="shimmer aspect-[4/5] border hairline"><JewelArt kind={['pearl', 'hoops', 'ring', 'studs', 'necklace', 'bracelet'][slug.length % 6]} finish={slug.length % 2 ? 'Silver tone' : 'Gold tone'} /></div>
          <p className="eyebrow mt-3 text-[9px] text-muted-foreground">Study · illustrative</p>
        </div>
      </div>
      <div className="prose prose-neutral max-w-none space-y-6 text-[16px] leading-[1.8] md:pt-16 [&_p]:text-foreground/85">
        {isContact ? (
          <>
            <p>Questions about a piece, a gift, or the atelier? Write to us and we will reply by email. We do not yet offer phone or chat support.</p>
            <div className="not-prose"><ContactForm /></div>
          </>
        ) : page.body}
      </div>
    </div>
  );
}
