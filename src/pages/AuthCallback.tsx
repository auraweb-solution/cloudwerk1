import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { supabase } from '@/integrations/supabase/client';
import { INITIAL_URL_HASH } from '@/lib/initial-hash';
import { FullPageLoader } from '@/components/FullPageLoader';

export default function AuthCallback() {
	const navigate = useNavigate();

	useEffect(() => {
		const hash = INITIAL_URL_HASH || window.location.hash;
		const params = new URLSearchParams(hash.replace(/^#/, ''));
		const run = async () => {
			if (supabase) await supabase.auth.getSession();
			if (params.get('type') === 'recovery' || params.get('error_code')) {
				navigate('/auth/reset-password', { replace: true, state: { hash } });
				return;
			}
			navigate('/', { replace: true });
		};
		void run();
	}, [navigate]);

	return <FullPageLoader label="Anmeldung wird abgeschlossen …" />;
}
