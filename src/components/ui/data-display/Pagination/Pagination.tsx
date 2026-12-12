/**
 * Pagination Component (React)
 * Page navigation with prev/next and numbered pages.
 */
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { paginationItemVariants } from './pagination.variants';

interface PaginationProps extends HTMLAttributes<HTMLElement> {
  /** Current active page (1-indexed) */
  currentPage: number;
  /** Total number of pages */
  totalPages: number;
  /** Callback when a page is selected */
  onPageChange: (page: number) => void;
  /** Maximum number of visible page buttons */
  maxVisible?: number;
  /** Button size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Words for screen readers, for a site in another language */
  labels?: Partial<PaginationLabels>;
}

interface PaginationLabels {
  nav: string;
  previous: string;
  next: string;
  more: string;
}

const defaultLabels: PaginationLabels = {
  nav: 'Pagination',
  previous: 'Previous page',
  next: 'Next page',
  more: 'More pages',
};

/**
 * Build the array of page numbers and ellipsis markers to render.
 *
 * @param current - The 1-indexed active page.
 * @param total   - Total number of pages.
 * @param max     - Size of the central sliding window. When `total <= max`,
 *                  every page is returned directly. Otherwise a window of
 *                  `max` pages is centered around `current`, and first/last
 *                  pages plus `'...'` ellipsis markers are added outside the
 *                  window as needed — so the returned array can contain more
 *                  than `max` entries.
 * @returns An array of page numbers and `'...'` separators.
 */
function getPageRange(current: number, total: number, max: number): (number | '...')[] {
  if (total <= max) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | '...')[] = [];
  const half = Math.floor(max / 2);
  let start = Math.max(1, current - half);
  const end = Math.min(total, start + max - 1);

  if (end - start < max - 1) {
    start = Math.max(1, end - max + 1);
  }

  if (start > 1) {
    pages.push(1);
    if (start > 2) pages.push('...');
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (end < total) {
    if (end < total - 1) pages.push('...');
    pages.push(total);
  }

  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  maxVisible = 5,
  size = 'md',
  labels: labelOverrides,
  className,
  ...attrs
}: PaginationProps) {
  const labels = { ...defaultLabels, ...labelOverrides };
  const pages = getPageRange(currentPage, totalPages, maxVisible);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  return (
    <nav className={cn('flex items-center gap-1', className)} aria-label={labels.nav} {...attrs}>
      {/* Previous */}
      {hasPrev ? (
        <button
          type="button"
          className={cn(paginationItemVariants({ variant: 'default', size }))}
          aria-label={labels.previous}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : (
        <span
          className={cn(paginationItemVariants({ variant: 'disabled', size }))}
          aria-disabled="true"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </span>
      )}

      {/* Page Numbers */}
      {pages.map((page, index) =>
        page === '...' ? (
          <span
            key={`ellipsis-${index}`}
            className={cn(
              paginationItemVariants({ variant: 'default', size }),
              'cursor-default hover:bg-transparent',
            )}
            role="separator"
            aria-label={labels.more}
          >
            <span aria-hidden="true">...</span>
          </span>
        ) : page === currentPage ? (
          <span
            key={page}
            className={cn(paginationItemVariants({ variant: 'active', size }))}
            aria-current="page"
          >
            {page}
          </span>
        ) : (
          <button
            key={page}
            type="button"
            className={cn(paginationItemVariants({ variant: 'default', size }))}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        ),
      )}

      {/* Next */}
      {hasNext ? (
        <button
          type="button"
          className={cn(paginationItemVariants({ variant: 'default', size }))}
          aria-label={labels.next}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : (
        <span
          className={cn(paginationItemVariants({ variant: 'disabled', size }))}
          aria-disabled="true"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}

export default Pagination;
