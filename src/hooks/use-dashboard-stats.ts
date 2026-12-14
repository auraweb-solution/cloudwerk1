import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { useAuth } from '@/contexts/AuthContext';

export type FileEvent = Tables<'file_events'>;
export type LoginEntry = Tables<'mfa_verifications'>;

export function useDashboardStats() {
	const { user, profile } = useAuth();
	const [files, setFiles] = useState<Tables<'files'>[]>([]);
	const [events, setEvents] = useState<FileEvent[]>([]);
	const [logins, setLogins] = useState<LoginEntry[]>([]);
	const [customerCount, setCustomerCount] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const userId = user?.id;
	const isBusiness = profile?.account_type === 'geschaeft';

	const load = useCallback(async () => {
		if (!supabase || !userId) return;
		setLoading(true);
		setError(null);
		const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
		const [f, e, l] = await Promise.all([
			supabase.from('files').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
			supabase.from('file_events').select('*').eq('user_id', userId).gte('created_at', since).order('created_at', { ascending: true }),
			supabase.from('mfa_verifications').select('*').eq('user_id', userId).order('verified_at', { ascending: false }).limit(6),
		]);
		if (f.error || e.error || l.error) setError('Einige Daten konnten nicht geladen werden.');
		setFiles(f.data ?? []);
		setEvents(e.data ?? []);
		setLogins(l.data ?? []);
		if (isBusiness) {
			const { count } = await supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('tenant_id', userId);
			setCustomerCount(count ?? 0);
		}
		setLoading(false);
	}, [userId, isBusiness]);

	useEffect(() => {
		void load();
	}, [load]);

	return { files, events, logins, customerCount, loading, error, reload: load };
}
