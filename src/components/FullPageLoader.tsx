import { Loader2 } from 'lucide-react';

export function FullPageLoader({ label = 'Wird geladen …' }: {label?: string;}) {
  return (
    <div data-ev-id="ev_0e45c0d851" className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-muted-foreground">
			<Loader2 className="size-7 animate-spin text-primary" />
			<p data-ev-id="ev_6a169995c6" className="text-sm">{label}</p>
		</div>);

}