import { useEffect, useRef } from 'react';

type SeoBreadcrumb = { name: string; path: string };
type SeoOptions = {
  indexable?: boolean;
  canonicalPath?: string;
  structuredData?: Record<string, unknown> | Record<string, unknown>[] | null;
  breadcrumbs?: SeoBreadcrumb[];
  pageType?: 'website' | 'product';
  image?: string;
};

const configuredSiteUrl = (import.meta.env.VITE_PUBLIC_SITE_URL ?? '').trim();
const publicSiteUrl = (() => {
  try {
    const url = new URL(configuredSiteUrl);
    return url.protocol === 'https:' && url.pathname === '/' && !url.search && !url.hash ? url.origin : '';
  } catch {
    return '';
  }
})();

export function useSeo(title: string, description: string, options: SeoOptions = {}) {
  const canonicalPath = options.canonicalPath ?? (typeof window === 'undefined' ? '/' : window.location.pathname);
  const schemaJson = JSON.stringify(options.structuredData ?? null);
  const breadcrumbsJson = JSON.stringify(options.breadcrumbs ?? []);
  useEffect(() => {
    document.title = `${title} | Dazzling Darlings`;
    const plainDescription = description.trim().replace(/\s+/g, ' ');
    const metaDescription = plainDescription.length <= 160
      ? plainDescription
      : `${plainDescription.slice(0, 157).replace(/\s+\S*$/, '')}…`;
    const set = (sel: string, attr: string, val: string) => {
      let el = document.head.querySelector(sel) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        const [k, v] = attr.split('=');
        el.setAttribute(k, v);
        document.head.appendChild(el);
      }
      el.setAttribute('content', val);
    };
    set('meta[name="description"]', 'name=description', metaDescription);
    set('meta[property="og:title"]', 'property=og:title', document.title);
    set('meta[property="og:description"]', 'property=og:description', metaDescription);
    set('meta[property="og:site_name"]', 'property=og:site_name', 'Dazzling Darlings');
    set('meta[property="og:type"]', 'property=og:type', options.pageType === 'product' ? 'product' : 'website');
    set('meta[name="twitter:title"]', 'name=twitter:title', document.title);
    set('meta[name="twitter:description"]', 'name=twitter:description', metaDescription);
    set('meta[name="twitter:card"]', 'name=twitter:card', options.image ? 'summary_large_image' : 'summary');

    const normalizedPath = `/${canonicalPath.split('?')[0].split('/').filter(Boolean).join('/')}`;
    const canonical = publicSiteUrl ? `${publicSiteUrl}${normalizedPath === '/' ? '/' : normalizedPath}` : '';
    let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonical) {
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonical;
      set('meta[property="og:url"]', 'property=og:url', canonical);
    } else {
      link?.remove();
      document.head.querySelector('meta[property="og:url"]')?.remove();
    }
    if (options.image && publicSiteUrl) set('meta[property="og:image"]', 'property=og:image', new URL(options.image, publicSiteUrl).href);

    const canIndex = import.meta.env.PROD
      && Boolean(publicSiteUrl)
      && import.meta.env.VITE_SEO_INDEXABLE === 'true'
      && options.indexable === true;
    set('meta[name="robots"]', 'name=robots', canIndex ? 'index, follow' : 'noindex, nofollow');

    document.getElementById('dd-seo-structured-data')?.remove();
    if (canIndex) {
      const graph: Record<string, unknown>[] = [
        {
          '@type': 'Organization',
          '@id': `${publicSiteUrl}/#organization`,
          name: 'Dazzling Darlings',
          url: publicSiteUrl,
        },
        {
          '@type': 'WebSite',
          '@id': `${publicSiteUrl}/#website`,
          name: 'Dazzling Darlings',
          url: publicSiteUrl,
          publisher: { '@id': `${publicSiteUrl}/#organization` },
          potentialAction: {
            '@type': 'SearchAction',
            target: `${publicSiteUrl}/collections/all?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
      ];
      const schema = JSON.parse(schemaJson) as Record<string, unknown> | Record<string, unknown>[] | null;
      if (Array.isArray(schema)) graph.push(...schema);
      else if (schema) graph.push(schema);
      const breadcrumbs = JSON.parse(breadcrumbsJson) as SeoBreadcrumb[];
      if (breadcrumbs.length > 1) {
        graph.push({
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbs.map((crumb, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: crumb.name,
            item: `${publicSiteUrl}${crumb.path.startsWith('/') ? crumb.path : `/${crumb.path}`}`,
          })),
        });
      }
      const script = document.createElement('script');
      script.id = 'dd-seo-structured-data';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
      document.head.appendChild(script);
    }
  }, [title, description, canonicalPath, schemaJson, breadcrumbsJson, options.indexable, options.pageType, options.image]);
}

/** Adds `is-in` to `.reveal` children when they enter the viewport. */
export function useReveal<T extends HTMLElement>(deps: unknown[] = []) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((e) => e.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

export const sizesFor = (kind: string): string[] =>
  kind === 'ring' ? ['6', '7', '8', '9'] : kind === 'bracelet' ? ['Petite', 'Standard'] : [];
