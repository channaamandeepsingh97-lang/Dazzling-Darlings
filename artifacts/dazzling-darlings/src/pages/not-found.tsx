import { Link } from 'wouter';
import { JewelArt } from '@/components/jewel-art';
import { useSeo } from '@/lib/site';

export default function NotFound() {
  useSeo('Page not found', 'This page does not exist at Dazzling Darlings.');
  return (
    <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-24 md:grid-cols-2 md:px-10 md:py-32">
      <div className="mx-auto w-2/3"><div className="aspect-[4/5] border hairline"><JewelArt kind="studs" finish="Gold tone" variant={2} label="Study of a single lost stud" /></div></div>
      <div>
        <p className="eyebrow text-muted-foreground">Error 404</p>
        <h1 className="font-display fade-in mt-5 text-6xl leading-[.95] md:text-8xl">Lost, like a<br /><em>single earring.</em></h1>
        <p className="mt-6 max-w-sm text-muted-foreground">The page you were looking for is not here. Perhaps it never was.</p>
        <Link href="/" className="btn-ink mt-10" data-testid="link-404-home">Return home</Link>
      </div>
    </div>
  );
}
