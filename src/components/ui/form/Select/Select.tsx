import { type SelectHTMLAttributes, type Ref, useId } from 'react';
import { cn } from '@/lib/cn';
import { ChevronDown } from 'lucide-react';
import { selectVariants } from './select.variants';

type SelectSize = 'sm' | 'md' | 'lg';

interface Option {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'ref' | 'size'> {
  ref?: Ref<HTMLSelectElement>;
  label?: string;
  error?: string;
  hint?: string;
  size?: SelectSize;
  options: Option[];
  placeholder?: string;
}

export function Select({ ref, label, error, hint, size = 'md', options, placeholder, className, id, ...props }: SelectProps) {
  const generatedId = useId();
  const selectId = id || generatedId;

  const selectStyles = cn(
    selectVariants({ size }),
    error && 'border-destructive focus-visible:ring-destructive'
  );

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-medium leading-none">
          {label}
        </label>
      )}

      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          className={selectStyles}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>

        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </div>
      </div>

      {error && (
        <p id={`${selectId}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}

      {hint && !error && (
        <p id={`${selectId}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export default Select;
