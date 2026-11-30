/**
 * Site hooks: change what Velocity's own files do (the layout's <html> attributes and
 * favicon, a page's head, translations, where blog posts come from) without editing
 * them. Each hook is described in src/lib/hooks.ts. Set none to keep Velocity as it ships.
 *
 * Upgrades never overwrite this file.
 *
 *   const hooks: SiteHooks = {
 *     documentAttributes: () => ({ 'data-season': 'winter' }),
 *   };
 */
import type { SiteHooks } from '@/lib/hooks';

const hooks: SiteHooks = {};

export default hooks;
