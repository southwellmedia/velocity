/**
 * Site hooks: how a project changes what Velocity's own files do, without editing them.
 *
 * Velocity's layout, SEO, translations, feed and share images ask the hooks in
 * src/config/hooks.ts, which belongs to the project: upgrades add it when it is
 * missing and never replace it. Every hook is optional, and a project that sets
 * none gets Velocity exactly as it ships. A content system (Velocity CMS) sets
 * them to put what is published in its editor into Velocity's pages.
 *
 * Hooks are read when a page is drawn, never as a module loads, so a hook may
 * answer differently for each request.
 */
import type { AstroGlobal } from 'astro';
import hooks from '@/config/hooks';

/** What a page asked its head to say (SEO.astro's props). */
export interface PageHeadAsked {
  title?: string;
  description?: string;
  noindex: boolean;
}

/** What the head says instead. Anything left out keeps what the page asked for. */
export interface PageHeadAnswer {
  /** The page's own title, still followed by " — <site name>". */
  title?: string;
  /** The whole title, used as it is. */
  fullTitle?: string;
  description?: string;
  noindex?: boolean;
}

/** What the feed and share images need of a blog post. */
export interface PostSummary {
  /** The post's address on this site, as getPostUrl gives it: '/blog/hello' */
  url: string;
  title: string;
  description: string;
  publishedAt: Date;
  author: string;
  tags: string[];
}

export interface SiteHooks {
  /**
   * Attributes added to <html> on every page: a theme's style or data attributes.
   * An attribute whose value is undefined is left out. lang, class and
   * data-default-theme stay Velocity's.
   */
  documentAttributes?: (astro: AstroGlobal) => Record<string, string | undefined>;
  /** The favicon every page names, in place of siteConfig.branding.favicon.svg. Undefined keeps that one. */
  favicon?: (astro: AstroGlobal) => { href: string; type: string } | undefined;
  /** What a page's head says (its title, description and robots), given what the page asked for. */
  pageHead?: (astro: AstroGlobal, asked: PageHeadAsked) => PageHeadAnswer | Promise<PageHeadAnswer>;
  /**
   * A word for a translation key, asked before the translation files: words someone
   * edited elsewhere. Undefined falls through to src/i18n/translations/ and ui.ts.
   */
  word?: (locale: string, key: string) => string | undefined;
  /** Where blog posts come from when they are not the blog content collection. */
  blog?: {
    /** The posts of a locale, newest first, for the RSS feed and share images. */
    summaries: (locale: string) => Promise<PostSummary[]>;
    /**
     * The posts are read when a page is asked for, not at build time. Share images are
     * then not made for posts, and the feed must be drawn on request: set
     * `route.prerender = false` for src/pages/rss.xml.ts in an `astro:route:setup` hook
     * of astro.config.mjs.
     */
    onRequest?: boolean;
  };
}

/** The project's hooks (src/config/hooks.ts). */
export function siteHooks(): SiteHooks {
  return hooks ?? {};
}
