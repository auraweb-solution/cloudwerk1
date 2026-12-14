import { supabase } from '@/integrations/supabase/client';

async function callPinFunction(body: Record<string, unknown>) {
	if (!supabase) throw new Error('Cloud Backend ist nicht verfügbar.');
	const { data, error } = await supabase.functions.invoke('email-pin', { body });
	if (error) {
		let message = 'Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut.';
		try {
			const ctx = (error as { context?: Response }).context;
			if (ctx && typeof ctx.json === 'function') {
				const json = (await ctx.json()) as { error?: string };
				if (json?.error) message = json.error;
			}
		} catch {
			// ignore parse errors
		}
		throw new Error(message);
	}
	return data as { success: boolean };
}

export function sendLoginPin() {
	return callPinFunction({ action: 'send' });
}

export function sendBrandingTestEmail() {
	return callPinFunction({ action: 'test' });
}

export function verifyLoginPin(pin: string) {
	return callPinFunction({ action: 'verify', pin });
}
