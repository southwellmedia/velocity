import { afterEach, describe, expect, it, vi } from 'vitest';
import hooks from '@/config/hooks';
import { translate } from '@/i18n';
import { siteHooks } from '@/lib/hooks';
import { shareCardPath } from '@/lib/share-card';

// The project's own hooks (src/config/hooks.ts) are replaced by an empty set, which a test fills and empties again.
vi.mock('@/config/hooks', () => ({ default: {} }));
const set = hooks as Record<string, unknown>;
afterEach(() => {
  for (const key of Object.keys(set)) delete set[key];
});

describe('site hooks', () => {
  it('with no hooks, Velocity is as it ships', () => {
    expect(siteHooks()).toEqual({});
    expect(translate('en', 'a11y.skipToContent')).toBe('Skip to content');
  });

  it('asks the word hook before the translation files, per call', () => {
    set.word = (locale: string, key: string) => (locale === 'en' && key === 'a11y.skipToContent' ? 'Jump to content' : undefined);
    expect(translate('en', 'a11y.skipToContent')).toBe('Jump to content');
    expect(translate('es', 'a11y.skipToContent')).not.toBe('Jump to content');
    delete set.word;
    expect(translate('en', 'a11y.skipToContent')).toBe('Skip to content');
  });

  it('takes the blog from the blog hook for the feed and share images', async () => {
    const post = { url: '/blog/hello', title: 'Hello', description: 'First', publishedAt: new Date('2026-01-01'), author: 'Team', tags: [] };
    set.blog = { summaries: async (locale: string) => (locale === 'en' ? [post] : []), onRequest: true };
    const { getPostSummaries } = await import('@/lib/blog');
    expect(await getPostSummaries('en')).toEqual([post]);
    expect(await getPostSummaries('es')).toEqual([]);
  });

  it('names the blog share card for a post read on request, which has no card of its own', () => {
    expect(shareCardPath('/blog/hello/')).toBe('/og/blog/hello.png');
    set.blog = { summaries: async () => [], onRequest: true };
    expect(shareCardPath('/blog/hello/')).toBe('/og/blog.png');
    expect(shareCardPath('/blog/')).toBe('/og/blog.png');
    expect(shareCardPath('/')).toBe('/og/index.png');
    expect(shareCardPath('/about/')).toBe('/og/about.png');
  });
});
