/**
 * Velocity UI registry: the starter's components as shadcn registry items, so
 * any Astro + Tailwind v4 project can copy them in with
 *
 *   npx shadcn@latest add https://demo.deployvelocity.com/r/init.json
 *   npx shadcn@latest add https://demo.deployvelocity.com/r/combobox.json
 *
 * Built from component-registry.json at build time by src/pages/r/. Nothing is
 * written to disk and nothing here ships to scaffolded projects (cleanup).
 *
 * A standalone project has none of Velocity's config, so a component that
 * reads it (header, footer, forms wired to Actions, anything that imports
 * @/config, @/assets or astro:env) is left out, and so is anything that uses
 * one. Components import translations from @/i18n; here that becomes
 * @/lib/velocity-ui/i18n, a small runtime the init item ships with the
 * built-in strings (en, es, fr).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extractProps, primaryFile } from './generate-components-ref.mjs';
import { join } from 'node:path';

export const REGISTRY_NAME = 'velocity';
export const REGISTRY_HOMEPAGE = 'https://deployvelocity.com';
/** Where the registry is served when the build has no real `site`. */
export const DEFAULT_ORIGIN = 'https://demo.deployvelocity.com';
export const ITEM_SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json';
export const REGISTRY_SCHEMA = 'https://ui.shadcn.com/schema/registry.json';

/** Imports a standalone project can't satisfy. */
const PROJECT_ONLY = [
  /^@\/config\//,
  /^@\/assets\//,
  /^astro:env/,
  /^astro:actions/,
  /^@\/lib\/(forms|form-delivery|schema|consent\.types|hooks)$/,
];

/**
 * Velocity's utilities, which init ships under src/lib/velocity-ui/ so they
 * never replace a project's own (shadcn projects have a src/lib/utils.ts with
 * cn in it). Imports of them are rewritten to match, and so is @/i18n.
 */
const INIT_LIB = ['cn', 'utils', 'anchor', 'field-errors'];
const REWRITES = {
  '@/i18n': '@/lib/velocity-ui/i18n',
  ...Object.fromEntries(INIT_LIB.map((name) => [`@/lib/${name}`, `@/lib/velocity-ui/${name}`])),
};

/** npm packages init installs, which components don't list again. */
const SHARED = ['clsx', 'tailwind-merge', 'class-variance-authority'];

/** npm packages that come with Astro itself and are never listed. */
const BUILT_IN = new Set(['astro']);

const IMPORT_RE = /(?:from\s+|import\s+|import\()\s*['"]([^'"]+)['"]/g;

/** @param {string} source */
export function importsOf(source) {
  return [...source.matchAll(IMPORT_RE)].map((m) => m[1]);
}

/** npm package name of a bare import (`lucide-react/dynamic` → `lucide-react`). */
function packageOf(specifier) {
  if (specifier.startsWith('.') || specifier.startsWith('@/') || specifier.includes(':'))
    return null;
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/** The origin registry items point at, from the build's `site`. */
export function registryOrigin(site) {
  if (!site) return DEFAULT_ORIGIN;
  const url = new URL(site);
  return url.hostname === 'example.com' ? DEFAULT_ORIGIN : url.origin;
}

/** Rewrites what a standalone project has under another path. */
export function forStandalone(content) {
  return content.replace(/(['"])(@\/[\w/-]+)\1/g, (match, quote, specifier) =>
    REWRITES[specifier] ? `${quote}${REWRITES[specifier]}${quote}` : match
  );
}

/** An example as a standalone project can run it: SEO breadcrumbs become the plain ones. */
function exampleForStandalone(example) {
  return forStandalone(example).replaceAll(
    "import Breadcrumbs from '@/components/seo/Breadcrumbs.astro';",
    "import Breadcrumbs from '@/components/ui/navigation/Breadcrumb/Breadcrumb.astro';"
  );
}

function fileType(path) {
  if (path.startsWith('src/lib/')) return 'registry:lib';
  if (path.startsWith('src/styles/')) return 'registry:file';
  return 'registry:component';
}

function readRegistry(root) {
  return JSON.parse(readFileSync(join(root, 'component-registry.json'), 'utf8'));
}

/**
 * Which components can stand alone: each one's own imports reach nothing
 * project-only, and every component it uses can stand alone too.
 */
export function standaloneComponents(root, registry = readRegistry(root)) {
  const components = registry.components;
  const blocked = new Map();
  for (const [key, component] of Object.entries(components)) {
    for (const file of component.files) {
      const path = join(root, file);
      if (!existsSync(path)) {
        blocked.set(key, `missing ${file}`);
        break;
      }
      const bad = importsOf(readFileSync(path, 'utf8')).find((s) =>
        PROJECT_ONLY.some((re) => re.test(s))
      );
      if (bad) {
        blocked.set(key, `imports ${bad}`);
        break;
      }
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const [key, component] of Object.entries(components)) {
      if (blocked.has(key)) continue;
      const dep = (component.dependencies?.components ?? []).find(
        (d) => blocked.has(d) || !components[d]
      );
      if (dep) {
        blocked.set(key, `uses ${dep}`);
        changed = true;
      }
    }
  }
  return {
    keys: Object.keys(components).filter((k) => !blocked.has(k)),
    blocked,
  };
}

/** The standalone translation runtime: same lookup as Velocity's, minus site files and hooks. */
const I18N_RUNTIME = `/**
 * Translations for Velocity UI components outside a Velocity project.
 * Built-in strings live in ./strings (en, es, fr). Override any of them with
 * setStrings('en', { form: { noResults: 'Nothing found' } }) before rendering.
 */
import { ui } from './strings';

type Dict = Record<string, unknown>;
export type TranslationParams = Record<string, string | number>;

const overrides: Record<string, Dict> = {};
export const defaultLocale = 'en';

/** Adds or replaces strings for a locale, merged over the built-in ones. */
export function setStrings(locale: string, strings: Dict): void {
  overrides[locale] = strings;
}

function lookup(dict: unknown, key: string): string | undefined {
  let node: unknown = dict;
  for (const part of key.split('.')) {
    if (!node || typeof node !== 'object') return undefined;
    node = (node as Dict)[part];
  }
  return typeof node === 'string' ? node : undefined;
}

export function translate(locale: string, key: string, params?: TranslationParams): string {
  const text =
    lookup(overrides[locale], key) ??
    lookup(ui[locale], key) ??
    lookup(overrides[defaultLocale], key) ??
    lookup(ui[defaultLocale], key) ??
    key;
  return params ? text.replace(/\\{(\\w+)\\}/g, (m, name: string) => (name in params ? String(params[name]) : m)) : text;
}

/** The page's locale: Astro's i18n routing when it is on, otherwise the default. */
export function getLocale(astro: { currentLocale?: string | undefined }): string {
  return astro.currentLocale ?? defaultLocale;
}

export function useTranslations(locale: string) {
  return (key: string, params?: TranslationParams) => translate(locale, key, params);
}
`;

/**
 * Themes name fonts Velocity loads with the Astro Fonts API. Without them a
 * font stack would be invalid, so these stand in. They sit in a layer, so the
 * variables a font loader sets (unlayered) still win.
 */
const FONT_FALLBACKS = `/* Themes use --font-manrope, --font-outfit and --font-jetbrains-mono. Until you
   load those fonts (the Astro Fonts API sets the variables), system fonts stand in. */
@layer base {
  :root {
    --font-manrope: system-ui;
    --font-outfit: system-ui;
    --font-jetbrains-mono: ui-monospace;
  }
}
`;

/** The stylesheet: Velocity's global.css, made an entry of its own. */
function stylesheet(root) {
  return readFileSync(join(root, 'src/styles/global.css'), 'utf8')
    .replace(
      /^\/\* Scan src\/ only\.[\s\S]*?\n@import 'tailwindcss' source\('\.\.'\);/m,
      "@import 'tailwindcss';"
    )
    .replaceAll("@import './tokens/", "@import './velocity/tokens/")
    .replace("@import './theme.css';", "@import './velocity/theme.css';")
    .replace(
      /\/\* Native cross-document view transitions[\s\S]*?@media \(prefers-reduced-motion: reduce\) \{\s*@view-transition \{\s*navigation: none;\s*\}\s*\}\n/,
      ''
    )
    .replace(/^\/\* Fonts are self-hosted[\s\S]*?\*\/\n/m, FONT_FALLBACKS)
    .replace(
      /^ {3}Velocity Global Styles\n/m,
      '   Velocity UI styles: tokens, themes and the Tailwind theme the components use.\n   Import this file once (for example in your layout) in place of your own\n   `@import "tailwindcss"` entry.\n'
    );
}

function file(path, content, target = path) {
  return { path, type: fileType(path), target, content };
}

/** @returns {object} the init item: utilities, styles, tokens, themes, translations. */
export function initItem(root) {
  const read = (p) => readFileSync(join(root, p), 'utf8');
  const files = [
    ...INIT_LIB.map((name) =>
      file(`src/lib/velocity-ui/${name}.ts`, forStandalone(read(`src/lib/${name}.ts`)))
    ),
    file('src/lib/velocity-ui/strings.ts', read('src/i18n/ui.ts')),
    file('src/lib/velocity-ui/i18n.ts', I18N_RUNTIME),
    file('src/styles/velocity-ui.css', stylesheet(root)),
  ];
  for (const dir of ['tokens', 'themes']) {
    for (const name of readdirSync(join(root, 'src/styles', dir))
      .filter((n) => n.endsWith('.css'))
      .sort()) {
      files.push(file(`src/styles/velocity/${dir}/${name}`, read(`src/styles/${dir}/${name}`)));
    }
  }
  files.push(
    file(
      'src/styles/velocity/theme.css',
      read('src/styles/theme.css').replace(
        'Upgrades never overwrite this file.',
        'Velocity UI never overwrites this file.'
      )
    )
  );
  return {
    $schema: ITEM_SCHEMA,
    name: 'init',
    type: 'registry:item',
    title: 'Velocity UI',
    description:
      'Everything Velocity UI components share: design tokens and two themes, the stylesheet (Tailwind v4 theme, dark mode, animations), cn and the other utilities, and translations for built-in labels. Add it first. Needs the @/* alias for src/* in tsconfig.json.',
    dependencies: ['tailwindcss', '@tailwindcss/vite', '@tailwindcss/typography', ...SHARED],
    files,
  };
}

/**
 * Components an example imports that the component itself doesn't use (a
 * ButtonGroup example holds Buttons), so the example runs once installed.
 */
function exampleNeeds(example, key, registry, available) {
  const byFile = new Map();
  for (const [other, c] of Object.entries(registry.components))
    for (const f of c.files) byFile.set(f, other);
  const needs = new Set();
  for (const specifier of importsOf(example)) {
    if (!specifier.startsWith('@/components/')) continue;
    const path = `src/${specifier.slice(2)}`;
    const other = byFile.get(path) ?? byFile.get(`${path}/index.ts`);
    if (other && other !== key && available.has(other)) needs.add(other);
  }
  return needs;
}

/** One component as a registry item. */
export function componentItem(
  root,
  key,
  origin,
  registry = readRegistry(root),
  available = new Set(standaloneComponents(root, registry).keys)
) {
  const component = registry.components[key];
  const docs = component.example ? exampleForStandalone(component.example) : undefined;
  const uses = new Set(component.dependencies?.components ?? []);
  if (docs) for (const other of exampleNeeds(docs, key, registry, available)) uses.add(other);
  const npm = new Set();
  const files = component.files.map((path) => {
    const content = forStandalone(readFileSync(join(root, path), 'utf8'));
    for (const specifier of importsOf(content)) {
      const pkg = packageOf(specifier);
      if (pkg && !BUILT_IN.has(pkg)) npm.add(pkg);
    }
    return file(path, content);
  });
  for (const utility of component.dependencies?.utilities ?? []) {
    for (const pkg of registry.utilities?.[utility]?.npm ?? []) npm.add(pkg);
  }
  // Shared packages come with init; list only what this component adds.
  for (const pkg of SHARED) npm.delete(pkg);
  const base = `${origin}/r/`;
  return {
    $schema: ITEM_SCHEMA,
    name: key,
    type: 'registry:ui',
    title: component.name,
    description: component.description,
    categories: [component.subcategory ?? component.category],
    dependencies: [...npm].sort(),
    registryDependencies: [`${base}init.json`, ...[...uses].map((d) => `${base}${d}.json`)],
    files,
    ...(docs ? { docs } : {}),
    meta: docsMeta(root, component),
  };
}

/**
 * What a docs site shows beside the code (ui.deployvelocity.com reads it from
 * here, so it needs nothing but the registry): the group, the props and their
 * types, and the registry's "use instead" notes as tips.
 */
function docsMeta(root, component) {
  const primary = primaryFile(component);
  const props = primary ? extractProps(root, primary, component.name) : undefined;
  return {
    group: component.category === 'ui' ? (component.subcategory ?? 'primitives') : component.category,
    react: component.files.some((f) => f.endsWith('.tsx')),
    props: props?.members ?? [],
    types: props?.types ?? [],
    tips: component.useInstead ?? [],
  };
}

/** registry.json: every item, with its files listed but not their contents. */
export function registryIndex(root, origin) {
  const registry = readRegistry(root);
  const { keys } = standaloneComponents(root, registry);
  const available = new Set(keys);
  const items = [
    initItem(root),
    ...keys.map((k) => componentItem(root, k, origin, registry, available)),
  ].map((item) => {
    const listed = {
      ...item,
      files: item.files.map(({ path, type, target }) => ({ path, type, target })),
    };
    delete listed.$schema;
    delete listed.docs;
    if (item.meta) listed.meta = { group: item.meta.group, react: item.meta.react };
    return listed;
  });
  return { $schema: REGISTRY_SCHEMA, name: REGISTRY_NAME, homepage: REGISTRY_HOMEPAGE, items };
}

/**
 * Every item, for static paths.
 * @returns {Array<{ name: string } & Record<string, unknown>>}
 */
export function registryItems(root, origin) {
  const registry = readRegistry(root);
  const { keys } = standaloneComponents(root, registry);
  const available = new Set(keys);
  return [initItem(root), ...keys.map((k) => componentItem(root, k, origin, registry, available))];
}
