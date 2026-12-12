/**
 * The Velocity UI registry (src/pages/r/, built by scripts/ui-registry.mjs)
 * must be installable as it is: every item complete, every dependency served,
 * and nothing that only works inside a Velocity project.
 */
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  importsOf,
  registryIndex,
  registryItems,
  registryOrigin,
  standaloneComponents,
  DEFAULT_ORIGIN,
  // @ts-expect-error -- plain JS module shared with the registry routes
} from '../../scripts/ui-registry.mjs';

type File = { path: string; type: string; target: string; content: string };
type Item = {
  name: string;
  type: string;
  files: File[];
  registryDependencies?: string[];
  dependencies?: string[];
};

const root = path.resolve(__dirname, '../..');
const origin = 'https://ui.test';
const items = registryItems(root, origin) as Item[];
const names = new Set(items.map((i) => i.name));

describe('Velocity UI registry', () => {
  it('starts with init and has no duplicate names', () => {
    expect(items[0].name).toBe('init');
    expect(names.size).toBe(items.length);
  });

  it('serves the interactive components people ask for first', () => {
    for (const key of [
      'button',
      'dialog',
      'combobox',
      'navigation-menu',
      'tabs',
      'toast',
      'pricing',
    ]) {
      expect(names.has(key), key).toBe(true);
    }
  });

  it('leaves out components that read a Velocity project config', () => {
    const { blocked } = standaloneComponents(root) as { blocked: Map<string, string> };
    for (const key of ['header', 'footer', 'contact-form', 'logo']) {
      expect(names.has(key), key).toBe(false);
      expect(blocked.has(key), key).toBe(true);
    }
  });

  it.each(items.map((i) => [i.name, i] as const))(
    '%s is complete and self-contained',
    (_name, item) => {
      expect(item.files.length).toBeGreaterThan(0);
      for (const file of item.files) {
        expect(file.content.length, file.path).toBeGreaterThan(0);
        expect(file.target, file.path).toBe(file.path);
        expect(file.path.startsWith('src/'), file.path).toBe(true);
        for (const specifier of importsOf(file.content)) {
          expect(specifier, `${file.path} imports ${specifier}`).not.toBe('@/i18n');
          // Velocity's utilities live in src/lib/velocity-ui/, never over a project's own.
          expect(specifier, `${file.path} imports ${specifier}`).not.toMatch(
            /^@\/lib\/(cn|utils|anchor|field-errors)$/
          );
          expect(specifier, `${file.path} imports ${specifier}`).not.toMatch(
            /^@\/(config|assets)\/|^astro:(env|actions)/
          );
        }
      }
      for (const dep of item.registryDependencies ?? []) {
        expect(dep.startsWith(`${origin}/r/`), dep).toBe(true);
        expect(names.has(dep.slice(`${origin}/r/`.length, -'.json'.length)), dep).toBe(true);
      }
    }
  );

  it("never writes over a shadcn project's own utils", () => {
    const paths = items.flatMap((i) => i.files.map((f) => f.path));
    expect(paths).not.toContain('src/lib/utils.ts');
    expect(paths).toContain('src/lib/velocity-ui/utils.ts');
  });

  it('installs what an example uses, so it runs as written', () => {
    const deps = items.find((i) => i.name === 'button-group')!.registryDependencies ?? [];
    expect(deps).toContain(`${origin}/r/button.json`);
  });

  it('lists every file once in the index, without contents', () => {
    const index = registryIndex(root, origin) as {
      items: { name: string; files: Partial<File>[] }[];
    };
    expect(index.items.map((i) => i.name)).toEqual(items.map((i) => i.name));
    expect(index.items.every((i) => i.files.every((f) => f.content === undefined))).toBe(true);
  });

  it('points at the demo site when the build has no real site', () => {
    expect(registryOrigin(undefined)).toBe(DEFAULT_ORIGIN);
    expect(registryOrigin('https://example.com')).toBe(DEFAULT_ORIGIN);
    expect(registryOrigin('https://ui.deployvelocity.com/')).toBe('https://ui.deployvelocity.com');
  });

  it('ships a stylesheet that stands alone', () => {
    const css = items[0].files.find((f) => f.path === 'src/styles/velocity-ui.css')!.content;
    expect(css).toContain("@import 'tailwindcss';");
    expect(css).not.toContain("source('..')");
    expect(css).not.toContain('@view-transition');
    expect(css).toContain("@import './velocity/theme.css';");
    expect(css).toContain('--font-manrope: system-ui;');
  });
});

describe('docs meta', () => {
  type Meta = { group: string; react: boolean; props: { name: string }[]; types: unknown[]; tips: string[] };
  it('gives every component its group, props and tips', () => {
    const button = (items as (Item & { meta?: Meta })[]).find((i) => i.name === 'button');
    expect(button?.meta?.group).toBe('form');
    expect(button?.meta?.react).toBe(true);
    expect(button?.meta?.props.map((p) => p.name)).toContain('variant');
    expect(button?.meta?.tips.length).toBeGreaterThan(0);
  });

  it('keeps only the group in the index', () => {
    const listed = (registryIndex(root, origin).items as { name: string; meta?: Record<string, unknown> }[]).find(
      (i) => i.name === 'button',
    );
    expect(listed?.meta).toEqual({ group: 'form', react: true });
  });
});
