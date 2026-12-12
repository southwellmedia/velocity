import { Bell, CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import { ToastProvider, useToast } from './Toast';
import { toastIconColors } from './toast.variants';

type Variant = keyof typeof toastIconColors;

const samples: { variant: Variant; label: string; icon: LucideIcon; title: string; description: string }[] = [
  { variant: 'default', label: 'Default', icon: Bell, title: 'Draft saved', description: 'Your page is saved as a draft.' },
  { variant: 'success', label: 'Success', icon: CircleCheck, title: 'Changes published', description: 'Your site is live with the new version.' },
  { variant: 'error', label: 'Error', icon: CircleAlert, title: 'Upload failed', description: 'The file is larger than 10 MB.' },
  { variant: 'warning', label: 'Warning', icon: TriangleAlert, title: 'Session ending', description: 'You will be signed out in 5 minutes.' },
  { variant: 'info', label: 'Info', icon: Info, title: 'Update available', description: 'Velocity 2.10 is ready to install.' },
];

function ToastButtons() {
  const { toast } = useToast();

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {samples.map(({ variant, label, icon: Icon, title, description }) => (
        <button
          key={variant}
          type="button"
          className="border-border bg-background text-foreground hover:bg-secondary focus-visible:ring-ring inline-flex h-9 items-center justify-center gap-2 rounded-md border px-3.5 text-sm font-medium shadow-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
          onClick={() => toast({ variant, title, description })}
        >
          <Icon aria-hidden="true" className={`size-4 ${toastIconColors[variant]}`} />
          {label}
        </button>
      ))}
    </div>
  );
}

export function ToastDemo() {
  return (
    <ToastProvider>
      <ToastButtons />
    </ToastProvider>
  );
}
