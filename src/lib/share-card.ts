/**
 * The share card a page names when it has no image of its own: the one
 * src/pages/og/[...slug].png.ts generates for its address. SEO.astro (og:image)
 * and BlogLayout (the post's structured data) both ask here, so they stay in step
 * with the cards that exist.
 */
import { isValidLocale, locales } from '@/i18n/config';
import { localizeRoute } from '@/i18n/paths';
import { siteHooks } from '@/lib/hooks';

/** OG slug for a page path: '/' → 'index', '/es' → 'es/index', '/es/blog' → 'es/blog' */
export function shareCardSlug(pathname: string): string {
  const clean = pathname.replace(/^\/|\/$/g, '');
  if (!clean) return 'index';
  return isValidLocale(clean) ? `${clean}/index` : clean;
}

/**
 * The card's path for a page, '/og/<slug>.png'. A post read when it is asked for (the
 * blog hook's onRequest) has no card of its own, so it names its blog's card instead.
 */
export function shareCardPath(pathname: string): string {
  if (siteHooks().blog?.onRequest) {
    const clean = `/${pathname.replace(/^\/|\/$/g, '')}`;
    const blog = locales.map((locale) => localizeRoute('blog', locale)).find((route) => clean.startsWith(`${route.replace(/\/$/, '')}/`));
    if (blog) return `/og/${shareCardSlug(blog)}.png`;
  }
  return `/og/${shareCardSlug(pathname)}.png`;
}
