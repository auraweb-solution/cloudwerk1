export type Audience = 'privat' | 'geschaeft';

export interface Plan {
	id: string;
	audience: Audience;
	name: string;
	tagline: string;
	monthly: number | null;
	unit: string;
	storage: string;
	features: string[];
	highlighted?: boolean;
	cta: string;
	ctaHref: string;
}

export const YEARLY_DISCOUNT = 0.2;

export const PLANS: Plan[] = [
	{
		id: 'privat_start',
		audience: 'privat',
		name: 'Start',
		tagline: 'Zum Ausprobieren und für wichtige Dokumente.',
		monthly: 0,
		unit: 'für immer kostenlos',
		storage: '10 GB',
		features: ['10 GB Speicher', 'Zwei-Faktor-Login per E-Mail-PIN', 'Server in Deutschland', 'Datenexport jederzeit'],
		cta: 'Kostenlos starten',
		ctaHref: '/registrieren?typ=privat',
	},
	{
		id: 'privat_plus',
		audience: 'privat',
		name: 'Plus',
		tagline: 'Für Fotos, Musik und das digitale Zuhause.',
		monthly: 3.99,
		unit: 'pro Monat, inkl. MwSt.',
		storage: '500 GB',
		features: ['500 GB Speicher', 'Alles aus Start', 'Versionsverlauf 30 Tage', 'Priorisierter E-Mail-Support'],
		highlighted: true,
		cta: 'Plus wählen',
		ctaHref: '/registrieren?typ=privat',
	},
	{
		id: 'privat_familie',
		audience: 'privat',
		name: 'Familie',
		tagline: 'Ein Speicher für den ganzen Haushalt.',
		monthly: 8.99,
		unit: 'pro Monat, inkl. MwSt.',
		storage: '2 TB',
		features: ['2 TB gemeinsamer Speicher', 'Bis zu 5 Personen', 'Alles aus Plus', 'Getrennte private Bereiche'],
		cta: 'Familie wählen',
		ctaHref: '/registrieren?typ=privat',
	},
	{
		id: 'business_team',
		audience: 'geschaeft',
		name: 'Team',
		tagline: 'Sichere Ablage für kleine Teams und Selbstständige.',
		monthly: 6.9,
		unit: 'pro Nutzer / Monat, zzgl. MwSt.',
		storage: '1 TB pro Nutzer',
		features: ['1 TB pro Nutzer', 'AV-Vertrag nach Art. 28 DSGVO', 'Zwei-Faktor-Login per E-Mail-PIN', 'Rechnung & SEPA-Lastschrift'],
		cta: 'Team testen',
		ctaHref: '/registrieren?typ=geschaeft',
	},
	{
		id: 'business_whitelabel',
		audience: 'geschaeft',
		name: 'White-Label',
		tagline: 'Ihre eigene Cloud – mit Ihrem Logo, für Ihre Kunden.',
		monthly: 14.9,
		unit: 'pro Nutzer / Monat, zzgl. MwSt.',
		storage: '2 TB pro Nutzer',
		features: ['Eigenes Logo & eigene Farben', 'Gebrandetes Kundenportal', 'Kundenübersicht im Dashboard', 'Alles aus Team'],
		highlighted: true,
		cta: 'White-Label testen',
		ctaHref: '/registrieren?typ=geschaeft',
	},
	{
		id: 'business_enterprise',
		audience: 'geschaeft',
		name: 'Enterprise',
		tagline: 'Für Agenturen, Kanzleien und Reseller mit vielen Kunden.',
		monthly: null,
		unit: 'individuelles Angebot',
		storage: 'Unbegrenzt skalierbar',
		features: ['Eigene Domain', 'SLA mit 99,9 % Verfügbarkeit', 'Dedizierter Ansprechpartner', 'Individuelle Integrationen'],
		cta: 'Kontakt aufnehmen',
		ctaHref: 'mailto:vertrieb@cloudwerk365.de',
	},
];

export function formatPrice(value: number): string {
	return `${value.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}
