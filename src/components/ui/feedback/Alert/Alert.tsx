import { type HTMLAttributes, type Ref, type ReactNode, useState } from 'react';
import { cn } from '@/lib/cn';
import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react';
import { alertVariants, alertIconColors, alertAccentColors, type AlertVariants } from './alert.variants';

interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'ref' | 'title'> {
  ref?: Ref<HTMLDivElement>;
  variant?: NonNullable<AlertVariants['variant']>;
  title?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  /** Accessible name of the dismiss button */
  dismissLabel?: string;
  children?: ReactNode;
}

const icons = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  error: CircleX,
} as const;

export function Alert({ ref, variant = 'info', title, dismissible = false, onDismiss, dismissLabel = 'Dismiss', className, children, ...rest }: AlertProps) {
  const [dismissed, setDismissed] = useState(false);
  const [hiding, setHiding] = useState(false);

  if (dismissed) return null;
  const VariantIcon = icons[variant as keyof typeof icons] ?? Info;

  const handleDismiss = () => {
    setHiding(true);
    setTimeout(() => {
      setDismissed(true);
      onDismiss?.();
    }, 150);
  };

  return (
    <div
      ref={ref}
      className={cn(
        alertVariants({ variant }),
        hiding && 'opacity-0 scale-[0.98]',
        className
      )}
      style={{ transition: 'opacity 150ms ease-out, transform 150ms ease-out' }}
      role="alert"
      {...rest}
    >
      <div className={cn('absolute left-0 top-0 bottom-0 w-1', alertAccentColors[variant])} />

      <div className={cn('shrink-0 mt-0.5', alertIconColors[variant])}>
        <VariantIcon className="w-5 h-5" aria-hidden="true" />
      </div>

      <div className="flex-1 min-w-0 pl-1">
        {title && (
          <h5 className="font-semibold text-sm mb-1 text-foreground">{title}</h5>
        )}
        <div className="text-sm leading-relaxed text-foreground-muted">{children}</div>
      </div>

      {dismissible && (
        <button
          type="button"
          className="shrink-0 p-1 -mr-1 -mt-1 rounded-md text-foreground-muted hover:text-foreground hover:bg-secondary transition-colors"
          aria-label={dismissLabel}
          onClick={handleDismiss}
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default Alert;
