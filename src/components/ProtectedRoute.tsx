import { type ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/contexts/AuthContext';
import { FullPageLoader } from '@/components/FullPageLoader';

export function ProtectedRoute({ children }: { children: ReactNode }) {
	const { user, loading, mfaVerified, mfaLoading } = useAuth();
	if (loading || (user && mfaLoading)) return <FullPageLoader />;
	if (!user) return <Navigate to="/login" replace />;
	if (!mfaVerified) return <Navigate to="/verifizieren" replace />;
	return <>{children}</>;
}
