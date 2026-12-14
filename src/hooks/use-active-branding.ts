import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';

/** Loads the white-label branding that applies to the signed-in user. */
export function useActiveBranding() {
	const { profile } = useAuth();
	const [branding, setBranding] = useState<Tables<'brandings'> | null>(null);
	const [loading, setLoading] = useState(true);

	const ownerId = profile ? (profile.account_type === 'geschaeft' ? profile.id : profile.tenant_id) : null;

	const reload = useCallback(async () => {
		if (!supabase || !ownerId) {
			setBranding(null);
			setLoading(false);
			return;
		}
		const { data } = await supabase.from('brandings').select('*').eq('user_id', ownerId).maybeSingle();
		setBranding(data ?? null);
		setLoading(false);
	}, [ownerId]);

	useEffect(() => {
		void reload();
	}, [reload]);

	return { branding, loading, reload };
}
