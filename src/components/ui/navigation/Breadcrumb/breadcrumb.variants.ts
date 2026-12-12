import { cva, type VariantProps } from 'class-variance-authority';

export const breadcrumbLinkVariants = cva('inline-flex items-center gap-1 rounded-sm transition-colors', {
  variants: {
    size: {
      sm: 'text-xs',
      md: 'text-sm',
    },
    current: {
      true: 'text-foreground font-medium',
      false:
        'text-foreground-muted hover:text-foreground focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
    },
  },
  defaultVariants: { size: 'md', current: false },
});

export type BreadcrumbVariants = VariantProps<typeof breadcrumbLinkVariants>;
