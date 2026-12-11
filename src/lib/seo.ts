import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import seo from '../content/seo.json';

type SeoPage = { path: string; title?: string; description?: string; image?: string; imageAlt?: string; noindex?: boolean };

const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
};

/** Same titles, descriptions and pictures as the static share pages (scripts/social-pages.mjs). */
export function usePageSeo(override?: Partial<SeoPage>) {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/';
    const pages = (seo.pages as SeoPage[]) ?? [];
    const page = { ...(pages.find((p) => p.path === path) ?? { path }), ...override } as SeoPage;
    const site = seo.site as { name: string; url: string; description?: string; image?: string };
    const title = page.title || site.name;
    const description = page.description || site.description || '';
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', `${site.url.replace(/\/$/, '')}${path === '/' ? '/' : path}`);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = `${site.url.replace(/\/$/, '')}${path === '/' ? '/' : path}`;
  }, [pathname, override?.title, override?.description]);
}
