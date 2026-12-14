/**
 * ⚠️ ROUTING RULES:
 * - Router is in main.tsx. Do NOT add another <BrowserRouter> here or anywhere.
 * - Use <Routes> + <Route> components ONLY. Do NOT use useRoutes().
 * - STATIC IMPORTS ONLY — no React.lazy() or dynamic import().
 * - Import from 'react-router' — NOT 'react-router-dom' (does not exist).
 */
import { Routes, Route, useLocation } from 'react-router';
import Index from '@/pages/Index';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import VerifyPin from '@/pages/VerifyPin';
import ForgotPassword from '@/pages/ForgotPassword';
import AuthCallback from '@/pages/AuthCallback';
import ResetPassword from '@/pages/ResetPassword';
import Dashboard from '@/pages/Dashboard';
import Portal from '@/pages/Portal';
import Impressum from '@/pages/Impressum';
import Datenschutz from '@/pages/Datenschutz';
import Agb from '@/pages/Agb';
import Share from '@/pages/Share';
import NotFound from '@/pages/NotFound';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { CookieBanner } from '@/components/CookieBanner';
import { Chatbot } from '@/components/Chatbot';

const CHATBOT_PATHS = ['/', '/impressum', '/datenschutz', '/agb'];

export default function App() {
	const { pathname } = useLocation();
	return (
		<>
			<Routes>
				<Route path="/" element={<Index />} />
				<Route path="/login" element={<Login />} />
				<Route path="/registrieren" element={<Register />} />
				<Route path="/verifizieren" element={<VerifyPin />} />
				<Route path="/passwort-vergessen" element={<ForgotPassword />} />
				<Route path="/auth/callback" element={<AuthCallback />} />
				<Route path="/auth/reset-password" element={<ResetPassword />} />
				<Route
					path="/dashboard"
					element={
						<ProtectedRoute>
							<Dashboard />
						</ProtectedRoute>
					}
				/>
				<Route path="/portal/:slug" element={<Portal />} />
				<Route path="/impressum" element={<Impressum />} />
				<Route path="/datenschutz" element={<Datenschutz />} />
				<Route path="/agb" element={<Agb />} />
				<Route path="/s/:token" element={<Share />} />
				<Route path="*" element={<NotFound />} />
			</Routes>
			{CHATBOT_PATHS.includes(pathname) ? <Chatbot /> : null}
			<CookieBanner />
		</>
	);
}
