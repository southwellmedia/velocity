import { cva, type VariantProps } from 'class-variance-authority';

export const buttonVariants = cva(
  [
    'group/button inline-flex items-center justify-center gap-2',
    'font-[number:var(--theme-button-weight,500)] rounded-[var(--theme-radius-button,var(--theme-radius-md))]',
    'transition-[background-color,border-color,color,box-shadow,transform,scale,translate] duration-150 ease-out',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        // The brand button has weight: a lit top edge, a glow that grows under it on hover and,
        // for people who don't ask for less motion, a slow sweep of light across it.
        brand: [
          'relative isolate overflow-hidden bg-brand-fill text-brand-ink hover:bg-brand-fill-hover focus-visible:ring-brand-600 active:scale-[0.97]',
          'shadow-[inset_0_1px_0_oklch(100%_0_0/0.16),0_1px_2px_color-mix(in_oklch,var(--color-brand-fill)_45%,transparent)]',
          'hover:shadow-[inset_0_1px_0_oklch(100%_0_0/0.16),0_1px_2px_color-mix(in_oklch,var(--color-brand-fill)_45%,transparent),0_10px_26px_-10px_color-mix(in_oklch,var(--color-brand-fill)_75%,transparent)]',
          'after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:-translate-x-[110%] after:bg-[linear-gradient(110deg,transparent_35%,oklch(100%_0_0/0.3)_50%,transparent_65%)] after:content-[""]',
          'motion-safe:hover:after:translate-x-[110%] motion-safe:hover:after:transition-transform motion-safe:hover:after:duration-700',
        ],
        primary:
          'bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-[0_10px_24px_-12px_color-mix(in_oklch,var(--color-primary)_60%,transparent)] active:scale-[0.97]',
        secondary:
          'bg-secondary text-secondary-foreground border border-border hover:bg-secondary-hover hover:border-border-strong active:scale-[0.97]',
        outline:
          'border border-border bg-background text-foreground shadow-xs hover:bg-secondary hover:border-border-strong hover:shadow-sm active:scale-[0.97]',
        ghost:
          'text-foreground-secondary hover:text-foreground hover:bg-secondary active:scale-[0.97]',
        link: 'text-foreground-secondary hover:text-foreground underline-offset-4 hover:underline',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 active:scale-[0.98]',
      },
      size: {
        sm: 'h-8 px-3 text-xs [&_svg]:h-4 [&_svg]:w-4',
        md: 'h-10 px-4 text-sm [&_svg]:h-5 [&_svg]:w-5',
        lg: 'h-12 px-5 text-base [&_svg]:h-5 [&_svg]:w-5',
      },
      fullWidth: {
        true: 'w-full',
      },
      icon: {
        true: 'rounded-[var(--theme-radius-button,var(--theme-radius-md))]',
      },
    },
    compoundVariants: [
      { icon: true, size: 'sm', class: 'h-8 w-8 px-0' },
      { icon: true, size: 'md', class: 'h-10 w-10 px-0' },
      { icon: true, size: 'lg', class: 'h-12 w-12 px-0' },
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

/**
 * What a button keeps when it brings its own look (`unstyled`): the layout, the
 * focus ring and the disabled state. No colour, size, radius, weight or hover.
 */
export const buttonUnstyled = [
  'inline-flex items-center justify-center',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
  'disabled:pointer-events-none disabled:opacity-50',
  '[&_svg]:pointer-events-none [&_svg]:shrink-0',
].join(' ');

/**
 * The icon after a button's words leans the way it leads on hover: forward, or up and out for
 * a link that leaves the site (an `arrow-up-right` or `external-link`). Put it on that icon.
 */
export function trailingIconClass(name?: string): string {
  const out = name && /up-right|external/.test(name);
  return [
    'motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out',
    out
      ? 'motion-safe:group-hover/button:translate-x-0.5 motion-safe:group-hover/button:-translate-y-0.5'
      : 'motion-safe:group-hover/button:translate-x-[3px]',
  ].join(' ');
}

export type ButtonVariants = VariantProps<typeof buttonVariants>;
