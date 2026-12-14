import { useEffect, useState } from 'react';
import { Loader2, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth, type Profile } from '@/contexts/AuthContext';
import { formatDate } from '@/lib/format';

export function CustomersPanel({ primary, hasBranding }: {primary: string;hasBranding: boolean;}) {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase || !user) return;
    supabase.
    from('profiles').
    select('*').
    eq('tenant_id', user.id).
    order('created_at', { ascending: false }).
    then(({ data }) => {
      setCustomers(data ?? []);
      setLoading(false);
    });
  }, [user]);

  return (
    <div data-ev-id="ev_3f1629367c" className="rounded-xl border border-border bg-white">
			<div data-ev-id="ev_48f14be4e4" className="flex items-center justify-between border-b border-border px-6 py-4">
				<div data-ev-id="ev_5a008f6c7d">
					<h2 data-ev-id="ev_294ca6825a" className="font-display text-xl font-bold text-[#07131a]">Ihre Kunden</h2>
					<p data-ev-id="ev_b5df8dd047" className="text-sm text-muted-foreground">Personen, die sich über Ihr Kundenportal registriert haben.</p>
				</div>
				<span data-ev-id="ev_4dad3e538d" className="rounded-md px-3 py-1 text-sm font-semibold" style={{ backgroundColor: `${primary}14`, color: primary }}>
					{customers.length}
				</span>
			</div>
			{loading ?
      <div data-ev-id="ev_cf7855e52e" className="flex justify-center p-10">
					<Loader2 className="size-6 animate-spin text-muted-foreground" />
				</div> :
      customers.length === 0 ?
      <div data-ev-id="ev_d5d3323a5b" className="flex flex-col items-center gap-3 p-10 text-center">
					<Users className="size-10 text-muted-foreground" />
					<p data-ev-id="ev_b21561c12e" className="text-sm text-muted-foreground">
						{hasBranding ? 'Noch keine Kunden. Teilen Sie den Link zu Ihrem Kundenportal.' : 'Richten Sie zuerst Ihr Branding ein, um Ihr Kundenportal zu aktivieren.'}
					</p>
				</div> :

      <div data-ev-id="ev_0556453fcf" className="overflow-x-auto">
					<table data-ev-id="ev_fab2cbfa12" className="w-full text-left text-sm">
						<thead data-ev-id="ev_5bf83ab2b8" className="bg-muted text-xs text-muted-foreground uppercase">
							<tr data-ev-id="ev_1fdd51635c">
								<th data-ev-id="ev_e8ac781135" className="px-6 py-3 font-medium">Name</th>
								<th data-ev-id="ev_2a199fdb96" className="px-6 py-3 font-medium">E-Mail</th>
								<th data-ev-id="ev_31120ea1ee" className="px-6 py-3 font-medium">Registriert</th>
							</tr>
						</thead>
						<tbody data-ev-id="ev_ca4e37ecc8" className="divide-y divide-border">
							{customers.map((c) =>
            <tr data-ev-id="ev_0a5cf0276b" key={c.id}>
									<td data-ev-id="ev_a49bd620b4" className="px-6 py-3.5 font-medium text-[#07131a]">{c.full_name || '–'}</td>
									<td data-ev-id="ev_5246c7b2f4" className="px-6 py-3.5 text-muted-foreground">{c.email}</td>
									<td data-ev-id="ev_e0ae390eeb" className="px-6 py-3.5 text-muted-foreground">{formatDate(c.created_at)}</td>
								</tr>
            )}
						</tbody>
					</table>
				</div>
      }
		</div>);

}