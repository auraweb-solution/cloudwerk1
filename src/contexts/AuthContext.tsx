import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/helpers';
import { getSessionIdFromToken } from '@/lib/session';

export type Profile = Tables<'profiles'>;

interface AuthContextValue {
	user: User | null;
	session: Session | null;
	profile: Profile | null;
	loading: boolean;
	mfaVerified: boolean;
	mfaLoading: boolean;
	refreshMfa: () => Promise<void>;
	refreshProfile: () => Promise<void>;
	signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [session, setSession] = useState<Session | null>(null);
	const [profile, setProfile] = useState<Profile | null>(null);
	const [loading, setLoading] = useState(true);
	const [mfaVerified, setMfaVerified] = useState(false);
	const [mfaLoading, setMfaLoading] = useState(true);

	const userId = user?.id ?? null;
	const sessionId = getSessionIdFromToken(session?.access_token);

	// Bootstrap: verified user from server, then keep in sync (synchronous callback only)
	useEffect(() => {
		if (!supabase) {
			setLoading(false);
			setMfaLoading(false);
			return;
		}
		const client = supabase;
		let active = true;
		client.auth.getUser().then(async ({ data }) => {
			const { data: s } = await client.auth.getSession();
			if (!active) return;
			setUser(data.user ?? null);
			setSession(data.user ? s.session : null);
			setLoading(false);
		});
		const {
			data: { subscription },
		} = client.auth.onAuthStateChange((_event, newSession) => {
			setSession(newSession);
			setUser(newSession?.user ?? null);
		});
		return () => {
			active = false;
			subscription.unsubscribe();
		};
	}, []);

	const refreshMfa = useCallback(async () => {
		if (!supabase || !userId || !sessionId) {
			setMfaVerified(false);
			setMfaLoading(false);
			return;
		}
		setMfaLoading(true);
		const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
		const { data, error } = await supabase
			.from('mfa_verifications')
			.select('id')
			.eq('user_id', userId)
			.eq('session_id', sessionId)
			.gt('verified_at', since)
			.maybeSingle();
		setMfaVerified(!error && !!data);
		setMfaLoading(false);
	}, [userId, sessionId]);

	useEffect(() => {
		if (loading) return;
		void refreshMfa();
	}, [loading, refreshMfa]);

	const refreshProfile = useCallback(async () => {
		if (!supabase || !userId) {
			setProfile(null);
			return;
		}
		const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
		setProfile(data ?? null);
	}, [userId]);

	useEffect(() => {
		void refreshProfile();
	}, [refreshProfile]);

	const signOut = useCallback(async () => {
		if (!supabase) return;
		await supabase.auth.signOut();
		setMfaVerified(false);
		setProfile(null);
	}, []);

	return (
		<AuthContext.Provider value={{ user, session, profile, loading, mfaVerified, mfaLoading, refreshMfa, refreshProfile, signOut }}>
			{children}
		</AuthContext.Provider>
	);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error('useAuth must be used within AuthProvider');
	return ctx;
}
