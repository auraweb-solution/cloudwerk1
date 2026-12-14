import { useState } from 'react';
import { PhoneUploadPanel } from '@/components/dashboard/PhoneUploadPanel';
import { useNavigate } from 'react-router';
import { FolderOpen, Palette, Users, UserCog, LogOut, Menu, X, LayoutDashboard, Mail, Music, Link2, PanelLeftClose, PanelLeftOpen, Smartphone } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveBranding } from '@/hooks/use-active-branding';
import { useSEO } from '@/hooks/use-seo';
import { brandFromRow, readableText } from '@/lib/brand';
import { FullPageLoader } from '@/components/FullPageLoader';
import { FilesPanel } from '@/components/dashboard/FilesPanel';
import { BrandingPanel } from '@/components/dashboard/BrandingPanel';
import { CustomersPanel } from '@/components/dashboard/CustomersPanel';
import { AccountPanel } from '@/components/dashboard/AccountPanel';

import { OverviewPanel } from '@/components/dashboard/OverviewPanel';
import { EmailBrandingPanel } from '@/components/dashboard/EmailBrandingPanel';
import { AudioPlayer } from '@/components/dashboard/AudioPlayer';
import { MusicPanel } from '@/components/dashboard/MusicPanel';
import { SharesPanel } from '@/components/dashboard/SharesPanel';
import type { DashboardTab, FileRow } from '@/components/dashboard/types';

type Tab = DashboardTab;

const TAB_TITLES: Record<Tab, string> = {
  overview: 'Übersicht',
  email: 'E-Mail-Branding-Center',
  files: 'Meine Dateien',
  phone: 'Handy-Upload',
  music: 'Musik & Audioplayer',
  shares: 'Geteilte Links',
  customers: 'Kunden',
  branding: 'White-Label-Branding',
  account: 'Konto'
};

export default function Dashboard() {
  const { profile, user, signOut } = useAuth();
  const { branding, reload } = useActiveBranding();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('overview');
  const [player, setPlayer] = useState<{queue: FileRow[];index: number;} | null>(null);

  function playFile(file: FileRow, queue: FileRow[]) {
    const list = queue.some((q) => q.id === file.id) ? queue : [file];
    setPlayer({ queue: list, index: list.findIndex((q) => q.id === file.id) });
  }
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('cw365-sidebar-collapsed') === '1');
  function toggleCollapsed() {
    setCollapsed((c) => {
      localStorage.setItem('cw365-sidebar-collapsed', c ? '0' : '1');
      return !c;
    });
  }
  useSEO({ title: 'Dashboard – Ihre Cloud', description: 'Ihre sichere Cloud-Ablage.', noindex: true });

  if (!profile || !user) return <FullPageLoader />;

  const isBusiness = profile.account_type === 'geschaeft';
  const brand = brandFromRow(branding);
  const sidebarText = readableText(brand.primary);

  const navItems: {id: Tab;label: string;icon: typeof FolderOpen;show: boolean;}[] = [
  { id: 'overview', label: 'Übersicht', icon: LayoutDashboard, show: true },
  { id: 'files', label: 'Dateien', icon: FolderOpen, show: true },
  { id: 'phone', label: 'Handy-Upload', icon: Smartphone, show: true },
  { id: 'music', label: 'Musik', icon: Music, show: true },
  { id: 'shares', label: 'Freigaben', icon: Link2, show: true },
  { id: 'customers', label: 'Kunden', icon: Users, show: isBusiness },
  { id: 'branding', label: 'Branding', icon: Palette, show: isBusiness },
  { id: 'email', label: 'E-Mail-Branding', icon: Mail, show: isBusiness },
  { id: 'account', label: 'Konto', icon: UserCog, show: true }];


  async function handleSignOut() {
    await signOut();
    navigate('/', { replace: true });
  }

  const renderSidebar = (compact: boolean, desktop: boolean) =>
  <div data-ev-id="ev_0bdcf41f6e" className={`flex h-full flex-col transition-[padding] duration-300 ${compact ? 'items-center px-3 py-5' : 'p-5'}`} style={{ backgroundColor: brand.primary, color: sidebarText }}>
			<div data-ev-id="ev_7d124e6ab8" className={`flex items-center gap-3 py-2 ${compact ? 'justify-center' : 'px-2'}`}>
				{brand.logoUrl ?
      <img data-ev-id="ev_3de1837baa" src={brand.logoUrl} alt={`${brand.name} Logo`} className={`h-9 w-auto rounded bg-white/90 object-contain p-0.5 ${compact ? 'max-w-[44px]' : 'max-w-[110px]'}`} /> :

      <span data-ev-id="ev_8b7d3fe267" className="grid size-9 place-items-center rounded-md font-display font-bold" style={{ backgroundColor: brand.accent, color: readableText(brand.accent) }}>
						{brand.name.charAt(0)}
					</span>
      }
				{compact ? null : <span data-ev-id="ev_0215173765" className="truncate font-display text-lg font-bold">{brand.name}</span>}
			</div>
			<nav data-ev-id="ev_a58469f0c7" className={`mt-8 flex flex-col gap-1 ${compact ? 'items-center' : ''}`} aria-label="Hauptmenü">
				{navItems.
      filter((n) => n.show).
      map((n) => {
        const active = tab === n.id;
        return (
          <button data-ev-id="ev_3847984a9e"
          key={n.id}
          type="button"
          onClick={() => {
            setTab(n.id);
            setMenuOpen(false);
          }}
          title={compact ? n.label : undefined}
          aria-current={active ? 'page' : undefined}
          className={`relative flex h-11 items-center gap-3 rounded-md text-sm font-medium transition ${compact ? 'w-11 justify-center' : 'px-3'} ${active ? '' : 'opacity-80 hover:bg-white/10 hover:opacity-100'}`}
          style={active ? { backgroundColor: brand.accent, color: readableText(brand.accent) } : undefined}>
            
								<n.icon className="size-4 shrink-0" /> {compact ? <span data-ev-id="ev_49ef8ae81b" className="sr-only">{n.label}</span> : n.label}
								{n.id === 'music' && player && compact ?
            <span data-ev-id="ev_5eda1c7df9" className="absolute top-2 right-2 size-2 rounded-full" style={{ backgroundColor: brand.accent }} aria-label="Wiedergabe läuft" /> :
            null}
								{n.id === 'music' && player && !compact ?
            <span data-ev-id="ev_c2c14a8f17" className="ml-auto flex h-3 items-end gap-0.5" aria-label="Wiedergabe läuft">
										{[0, 1, 2].map((i) => <span data-ev-id="ev_fe445bdd58" key={i} className="eq-bar w-0.5 rounded-sm bg-current" style={{ animationDelay: `${i * 140}ms` }} />)}
									</span> :
            null}
							</button>);

      })}
			</nav>
			<div data-ev-id="ev_ddf1510692" className={`mt-auto flex flex-col gap-3 border-t border-current/15 pt-4 ${compact ? 'items-center' : 'w-full'}`}>
				{desktop ?
      <button data-ev-id="ev_bd1c49aa4e" type="button" onClick={toggleCollapsed} title={compact ? 'Menü ausklappen' : undefined} aria-label={compact ? 'Menü ausklappen' : 'Menü einklappen'} aria-expanded={!compact} className={`flex h-10 items-center gap-3 rounded-md text-sm font-medium opacity-80 transition hover:bg-white/10 hover:opacity-100 ${compact ? 'w-11 justify-center' : 'px-3'}`}>
						{compact ? <PanelLeftOpen className="size-4" /> : <><PanelLeftClose className="size-4" /> Menü einklappen</>}
					</button> :
      null}
				{compact ? null :
      <div data-ev-id="ev_c2793179fb" className="px-2 text-sm">
					<p data-ev-id="ev_c0d56d3bca" className="truncate font-semibold">{profile.full_name || user.email}</p>
					<p data-ev-id="ev_d9a12842c3" className="truncate opacity-70">{isBusiness ? profile.company_name || 'Geschäftskunde' : 'Privatkunde'}</p>
				</div>}
				<button data-ev-id="ev_132b72f998" type="button" onClick={() => void handleSignOut()} title={compact ? 'Abmelden' : undefined} aria-label="Abmelden" className={`flex h-10 items-center gap-3 rounded-md text-sm font-medium opacity-80 transition hover:bg-white/10 hover:opacity-100 ${compact ? 'w-11 justify-center' : 'px-3'}`}>
					<LogOut className="size-4" /> {compact ? null : 'Abmelden'}
				</button>
			</div>
		</div>;


  return (
    <div data-ev-id="ev_b16acc87e7" className={`min-h-screen bg-muted lg:grid lg:transition-[grid-template-columns] lg:duration-300 ${collapsed ? 'lg:grid-cols-[76px_1fr]' : 'lg:grid-cols-[260px_1fr]'}`}>
			<aside data-ev-id="ev_cbeda5827c" className="sticky top-0 hidden h-screen overflow-hidden lg:block">{renderSidebar(collapsed, true)}</aside>

			<header data-ev-id="ev_f8a64c33a2" className="flex items-center justify-between px-5 py-3 lg:hidden" style={{ backgroundColor: brand.primary, color: sidebarText }}>
				<span data-ev-id="ev_4e4b26d14e" className="font-display font-bold">{brand.name}</span>
				<button data-ev-id="ev_cd48dfc15b" type="button" onClick={() => setMenuOpen(true)} className="grid size-10 place-items-center" aria-label="Menü öffnen">
					<Menu className="size-5" />
				</button>
			</header>
			{menuOpen ?
      <div data-ev-id="ev_b60814d672" className="fixed inset-0 z-50 lg:hidden">
					<button data-ev-id="ev_97bbd0d5ca" type="button" className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} aria-label="Menü schließen" />
					<div data-ev-id="ev_f9ff4f76f6" className="slide-up-in absolute inset-y-0 left-0 w-72">
						{renderSidebar(false, false)}
						<button data-ev-id="ev_28ef5ec8de" type="button" onClick={() => setMenuOpen(false)} className="absolute top-4 right-3 grid size-10 place-items-center" style={{ color: sidebarText }} aria-label="Menü schließen">
							<X className="size-5" />
						</button>
					</div>
				</div> :
      null}

			<main data-ev-id="ev_46e59778ec" className={`px-5 py-8 md:px-10 md:py-10 ${player ? 'pb-40 md:pb-32' : ''}`}>
				<h1 data-ev-id="ev_6db658d468" className="font-display text-3xl font-bold tracking-tight text-[#07131a]">{TAB_TITLES[tab]}</h1>
				<p data-ev-id="ev_41b27de7a6" className="mt-1 mb-8 text-muted-foreground">
					{tab === 'files' ? `Hallo ${profile.full_name?.split(' ')[0] ?? ''}! Ihre Dateien liegen sicher in Deutschland.` : null}
					{tab === 'overview' ? `Willkommen zurück${profile.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}! Hier sehen Sie alles auf einen Blick.` : null}
          {tab === 'music' ? 'Hören Sie Ihre Musik direkt in der Cloud – ohne Download.' : null}
          {tab === 'shares' ? 'Alle Dateien, die Sie per Link geteilt haben. Links können Sie jederzeit deaktivieren.' : null}
          {tab === 'email' ? 'Gestalten Sie die Anmelde-E-Mails für sich und Ihre Kunden.' : null}
          {tab === 'customers' ? 'Alle Endkunden Ihres White-Label-Portals.' : null}
					{tab === 'branding' ? 'Gestalten Sie die Cloud in Ihrem Corporate Design.' : null}
					{tab === 'account' ? 'Verwalten Sie Ihre Daten und Einstellungen.' : null}
				</p>
				{tab === 'overview' ? <OverviewPanel primary={brand.primary} accent={brand.accent} isBusiness={isBusiness} onNavigate={setTab} onPlay={playFile} /> : null}
        {tab === 'files' ? <FilesPanel primary={brand.primary} onPlay={playFile} /> : null}
        {tab === 'phone' ? <PhoneUploadPanel primary={brand.primary} onGoToFiles={() => setTab('files')} /> : null}
        {tab === 'shares' ? <SharesPanel primary={brand.primary} onGoToFiles={() => setTab('files')} /> : null}
        {tab === 'music' ? <MusicPanel primary={brand.primary} accent={brand.accent} currentId={player ? player.queue[player.index]?.id ?? null : null} onPlay={playFile} onGoToUpload={() => setTab('files')} /> : null}
        {tab === 'email' && isBusiness ? <EmailBrandingPanel key={branding?.updated_at ?? 'neu'} branding={branding} onSaved={() => void reload()} onGoToBranding={() => setTab('branding')} /> : null}
				{tab === 'customers' && isBusiness ? <CustomersPanel primary={brand.primary} hasBranding={!!branding} /> : null}
				{tab === 'branding' && isBusiness ? <BrandingPanel key={branding?.updated_at ?? 'neu'} branding={branding} onSaved={() => void reload()} /> : null}
				{tab === 'account' ? <AccountPanel primary={brand.primary} /> : null}
        {player ?
        <AudioPlayer
          queue={player.queue}
          index={player.index}
          primary={brand.primary}
          accent={brand.accent}
          sidebarCollapsed={collapsed}
          onIndexChange={(i) => setPlayer((p) => p && i >= 0 && i < p.queue.length ? { ...p, index: i } : p)}
          onClose={() => setPlayer(null)} /> :
        null}
			</main>
		</div>);

}