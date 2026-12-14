import { Cloud } from 'lucide-react';

export function Logo({ dark = false }: {dark?: boolean;}) {
  return (
    <span data-ev-id="ev_576a222429" className="flex items-center gap-2.5">
			<span data-ev-id="ev_d1d1f4d1fa" className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground">
				<Cloud className="size-5" strokeWidth={2.4} />
			</span>
			<span data-ev-id="ev_cad1fc1dec" className={`font-display text-lg font-bold tracking-tight ${dark ? 'text-white' : 'text-[#07131a]'}`}>Cloudwerk365</span>
		</span>);

}