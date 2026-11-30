import { useEffect, useRef } from 'react';

export function useSeo(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | Dazzling Darlings`;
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
    set('meta[name="description"]', 'name=description', description);
    set('meta[property="og:title"]', 'property=og:title', document.title);
    set('meta[property="og:description"]', 'property=og:description', description);
    set('meta[name="robots"]', 'name=robots', 'noindex, nofollow');
  }, [title, description]);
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
