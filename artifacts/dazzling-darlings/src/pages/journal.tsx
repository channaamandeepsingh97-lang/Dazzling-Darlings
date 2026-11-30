import { Link, useParams } from 'wouter';
import { JewelArt } from '@/components/jewel-art';
import { articles } from '@/lib/content';
import { useReveal, useSeo } from '@/lib/site';
import NotFound from '@/pages/not-found';

export function JournalIndex() {
  useSeo('Journal', 'Styling notes, gifting thoughts and atelier letters from Dazzling Darlings.');
  const ref = useReveal<HTMLDivElement>();
  const [lead, ...rest] = articles;
  return (
    <div ref={ref} className="mx-auto max-w-[1440px] px-5 md:px-10">
      <header className="border-b hairline pb-10 pt-16 md:pt-24">
        <p className="eyebrow text-muted-foreground">The journal</p>
        <h1 className="font-display fade-in mt-5 text-6xl md:text-8xl">Notes on wearing it well</h1>
      </header>
      <Link href={`/journal/${lead.slug}`} className="group mt-14 grid gap-10 md:grid-cols-2" data-testid={`link-article-${lead.slug}`}>
        <div className="shimmer aspect-[4/5] border hairline"><div className="lift h-full"><JewelArt kind={lead.kind} finish={lead.finish} tone="dark" /></div></div>
        <div className="self-center">
          <p className="eyebrow text-muted-foreground">{lead.kicker}</p>
          <h2 className="font-display mt-4 text-5xl md:text-7xl">{lead.title}</h2>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">{lead.dek}</p>
          <span className="link-underline eyebrow mt-8 inline-block pb-1">Read</span>
        </div>
      </Link>
      <div className="mt-24 grid gap-12 md:grid-cols-3">
        {rest.map((a, i) => (
          <Link key={a.slug} href={`/journal/${a.slug}`} className="group reveal block" style={{ transitionDelay: `${i * 80}ms` }} data-testid={`link-article-${a.slug}`}>
            <div className="shimmer aspect-square border hairline"><div className="lift h-full"><JewelArt kind={a.kind} finish={a.finish} variant={i} /></div></div>
            <p className="eyebrow mt-5 text-muted-foreground">{a.kicker}</p>
            <h3 className="font-display mt-2 text-3xl">{a.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{a.dek}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function JournalArticle() {
  const { slug } = useParams<{ slug: string }>();
  const a = articles.find((x) => x.slug === slug);
  useSeo(a ? a.title : 'Note not found', a ? a.dek : 'This journal entry could not be found.');
  if (!a) return <NotFound />;
  const next = articles[(articles.indexOf(a) + 1) % articles.length];
  return (
    <article className="mx-auto max-w-[1440px] px-5 md:px-10">
      <header className="mx-auto max-w-3xl pb-14 pt-16 text-center md:pt-24">
        <nav className="eyebrow text-[9.5px] text-muted-foreground"><Link href="/journal">Journal</Link> / {a.kicker}</nav>
        <h1 className="font-display fade-in mt-6 text-6xl leading-[.95] md:text-8xl" data-testid="text-article-title">{a.title}</h1>
        <p className="font-display mt-6 text-2xl italic text-muted-foreground">{a.dek}</p>
      </header>
      <figure className="mx-auto max-w-4xl">
        <div className="shimmer aspect-[16/10] overflow-hidden border hairline"><JewelArt kind={a.kind} finish={a.finish} tone="dark" /></div>
        <figcaption className="eyebrow mt-3 text-[9px] text-muted-foreground">Editorial study · illustrative</figcaption>
      </figure>
      <div className="mx-auto mt-16 max-w-2xl space-y-7 text-[17px] leading-[1.8]">
        {a.body.map((para, i) => (
          <p key={i} className={i === 0 ? 'first-letter:font-display first-letter:float-left first-letter:mr-3 first-letter:text-7xl first-letter:leading-[.8]' : ''}>{para}</p>
        ))}
      </div>
      <div className="mx-auto mt-24 max-w-2xl border-t hairline pt-8">
        <p className="eyebrow text-muted-foreground">Next note</p>
        <Link href={`/journal/${next.slug}`} className="font-display link-underline mt-3 inline-block text-4xl" data-testid="link-next-article">{next.title}</Link>
      </div>
    </article>
  );
}
