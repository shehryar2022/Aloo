import React, { useEffect } from 'react';
import {
  Bell,
  Briefcase,
  Car,
  FileText,
  HelpCircle,
  Home,
  LineChart,
  Settings,
  Smartphone,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { BE_ECONOMY_CONFIG, formatCompactCurrency } from './config';
import type { MainSectionId } from './types';
import type { EmpireGameController } from './useEmpireGame';
import { MobilePhoneWorkspace } from './components/MobilePhoneWorkspace';
import { ToastBar } from './components/ToastBar';
import { HomeView } from './components/views/EmpireViews';
import {
  EmpireHubView,
  HelpSupportHubView,
  MarketsHubView,
  ProfileHubView,
  RecordsHubView,
  VehiclesHubView,
} from './components/views/HubViews';
import { NotificationsModal } from './components/views/SocialViews';

interface DesktopGameShellProps {
  game: EmpireGameController;
}

interface SidebarNavItem {
  id: MainSectionId;
  label: string;
  shortcut: string;
  icon: React.ReactNode;
}

const SIDEBAR_ITEMS: SidebarNavItem[] = [
  { id: 'home', label: 'Home', shortcut: '1', icon: <Home size={16} /> },
  { id: 'empire', label: 'Empire', shortcut: '2', icon: <Briefcase size={16} /> },
  { id: 'markets', label: 'Markets', shortcut: '3', icon: <LineChart size={16} /> },
  { id: 'vehicles', label: 'Vehicles', shortcut: '4', icon: <Car size={16} /> },
  { id: 'records', label: 'My Records', shortcut: '5', icon: <FileText size={16} /> },
  { id: 'profile', label: 'Profile', shortcut: '6', icon: <UserCheck size={16} /> },
  { id: 'help_support', label: 'Help & Support', shortcut: '7', icon: <HelpCircle size={16} /> },
  { id: 'mobile', label: 'Mobile', shortcut: '8', icon: <Smartphone size={16} /> },
];

const KEY_MAP: Record<string, { section: MainSectionId; subTab?: string }> = {
  '1': { section: 'home' },
  '2': { section: 'empire', subTab: 'businesses' },
  '3': { section: 'markets', subTab: 'stocks' },
  '4': { section: 'vehicles', subTab: 'dealership' },
  '5': { section: 'records', subTab: 'purchases' },
  '6': { section: 'profile', subTab: 'overview' },
  '7': { section: 'help_support', subTab: 'whats_new' },
  '8': { section: 'mobile' },
};

export const DesktopGameShell: React.FC<DesktopGameShellProps> = ({ game }) => {
  const state = game.state!;
  const unreadCount = game.summary.unreadNotifs;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const mapped = KEY_MAP[e.key];
      if (mapped) {
        e.preventDefault();
        if (mapped.section === 'mobile') {
          game.openMobileLauncher();
        } else {
          game.navigateTo(mapped.section, mapped.subTab);
        }
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        game.setNotificationsOpen((v) => !v);
        return;
      }
      if (e.key === 'm' || e.key === 'M' || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        game.openMobileLauncher();
        return;
      }
      if (e.key === 'Escape' && game.notificationsOpen) {
        e.preventDefault();
        game.setNotificationsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    game.notificationsOpen,
    game.setNotificationsOpen,
    game.navigateTo,
    game.openMobileLauncher,
  ]);

  const initials = state.username.slice(0, 2).toUpperCase();

  const activeSectionMeta = SIDEBAR_ITEMS.find((i) => i.id === game.section) || SIDEBAR_ITEMS[0];

  return (
    <div className="min-h-screen w-full be-navy-canvas text-[#f3f5f8] flex overflow-x-clip">
      {/* Full-Height Obsidian Architectural Left Rail — Strictly 8 Main Game Sections */}
      <aside className="w-[248px] shrink-0 sticky top-0 h-screen bg-[#0c1018] border-r border-white/[0.08] flex flex-col">
        {/* Brand Header */}
        <div className="h-[60px] px-5 border-b border-white/[0.08] flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#e5b85c]/12 border border-[#e5b85c]/45 flex items-center justify-center font-[Outfit,sans-serif] font-extrabold text-xs text-[#e5b85c] shrink-0">
            BE
          </div>
          <div className="min-w-0 leading-tight">
            <div className="font-[Outfit,sans-serif] text-[14px] font-bold tracking-tight text-white truncate">
              Business Empire
            </div>
            <div className="text-[10px] font-semibold tracking-[0.18em] text-[#e5b85c] uppercase">
              By Downfall
            </div>
          </div>
        </div>

        <nav
          className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
          aria-label="Desktop navigation"
        >
          {SIDEBAR_ITEMS.map((item) => {
            const active = game.section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'mobile') {
                    game.openMobileLauncher();
                  } else {
                    game.navigateTo(item.id);
                  }
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative w-full px-3 py-2.5 rounded-lg flex items-center justify-between gap-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white/[0.06] text-white'
                    : 'text-[#94a3b8] hover:bg-white/[0.03] hover:text-[#f1f5f9]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r bg-[#e5b85c]"
                  />
                )}
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className={active ? 'text-[#e5b85c]' : 'text-[#64748b]'}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                <kbd className="font-mono text-[10px] text-[#64748b]">{item.shortcut}</kbd>
              </button>
            );
          })}
        </nav>

        {/* Footer Release Trigger */}
        <div className="p-3 border-t border-white/[0.08] shrink-0">
          <button
            type="button"
            onClick={() => game.navigateTo('help_support', 'whats_new')}
            className="w-full px-3 py-2 rounded-lg bg-[#111622] border border-white/[0.08] flex items-center justify-between gap-2 text-left hover:border-white/[0.18] transition-colors"
          >
            <span className="text-[11px] font-medium text-[#cbd5e1] whitespace-nowrap">
              Release Notes
            </span>
            <span className="font-mono text-[11px] text-[#e5b85c] tabular-nums">
              v{BE_ECONOMY_CONFIG.GAME_VERSION}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Slim 60px Sticky Command Header */}
        <header className="sticky top-0 z-30 h-[60px] bg-[#090c12]/90 backdrop-blur-md border-b border-white/[0.08] px-6 flex items-center justify-between gap-4 shrink-0">
          {/* Left: Active Workspace & Player Capsule */}
          <div className="flex items-center gap-4 min-w-0">
            <div className="hidden xl:block">
              <div className="font-[Outfit,sans-serif] text-[15px] font-semibold text-white leading-tight whitespace-nowrap">
                {activeSectionMeta.label}
              </div>
            </div>
            <div className="hidden xl:block h-5 w-px bg-white/[0.08]" />
            <button
              type="button"
              onClick={() => game.navigateTo('profile', 'overview')}
              className="flex items-center gap-2.5 min-w-0 hover:opacity-90 transition-opacity text-left"
            >
              <div className="w-8 h-8 rounded-full bg-[#161d2b] border border-[#e5b85c]/50 flex items-center justify-center font-bold text-[11px] text-[#e5b85c] shrink-0">
                {initials}
              </div>
              <div className="min-w-0 leading-tight">
                <div className="text-[13px] font-semibold text-white truncate max-w-[150px]">
                  {state.username}
                </div>
                <div className="text-[11px] text-[#94a3b8] whitespace-nowrap">
                  {game.isOnline ? 'Online' : 'Offline'}
                </div>
              </div>
            </button>
          </div>

          {/* Center: Passive Tabular Treasury Strip (EMPIRE PAY lives strictly inside MOBILE) */}
          <div className="hidden lg:flex items-center border border-white/[0.08] bg-[#111622] rounded-lg divide-x divide-white/[0.08] overflow-hidden shrink-0">
            <div className="px-3 py-1.5 flex items-center gap-2">
              <Wallet size={13} className="text-[#e5b85c] shrink-0" />
              <span className="text-[10px] uppercase tracking-wider text-[#94a3b8] whitespace-nowrap">
                Net Worth
              </span>
              <span className="font-mono tabular-nums text-[12px] font-semibold text-[#34d399]">
                {formatCompactCurrency(game.summary.netWorth, 'whiteCash')}
              </span>
            </div>
            <div className="px-3 py-1.5 flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#94a3b8]">BC</span>
              <span className="font-mono tabular-nums text-[12px] font-semibold text-[#f1f5f9]">
                {formatCompactCurrency(state.blackCash, 'blackCash').replace(/^BC\s*/, '')}
              </span>
            </div>
            <div className="px-3 py-1.5 flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#94a3b8]">WC</span>
              <span className="font-mono tabular-nums text-[12px] font-semibold text-[#f1f5f9]">
                {formatCompactCurrency(state.whiteCash, 'whiteCash').replace(/^WC\s*/, '')}
              </span>
            </div>
            <div className="px-3 py-1.5 flex items-center gap-1.5">
              <span className="text-[10px] uppercase tracking-wider text-[#94a3b8]">BE</span>
              <span className="font-mono tabular-nums text-[12px] font-semibold text-[#e5b85c]">
                {formatCompactCurrency(state.be, 'be').replace(/^BE\s*/, '')}
              </span>
            </div>
          </div>

          {/* Right: Working Utility Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={game.openMobileLauncher}
              aria-label="Open Personal Mobile Smartphone"
              title="Mobile Smartphone (M / 8)"
              className={`h-9 px-3 rounded-lg border flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                game.section === 'mobile'
                  ? 'bg-[#e5b85c] text-[#090c12] border-[#e5b85c] font-semibold'
                  : 'bg-[#111622] border-white/[0.08] text-[#cbd5e1] hover:border-white/[0.2] hover:text-white'
              }`}
            >
              <Smartphone size={14} />
              <span>Mobile</span>
            </button>

            <button
              type="button"
              onClick={() => game.setNotificationsOpen(true)}
              aria-label="Open Notifications"
              title="Notifications (N)"
              className={`relative h-9 px-2.5 rounded-lg border flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                game.notificationsOpen
                  ? 'bg-[#e5b85c] text-[#090c12] border-[#e5b85c] font-semibold'
                  : 'bg-[#111622] border-white/[0.08] text-[#cbd5e1] hover:border-white/[0.2] hover:text-white'
              }`}
            >
              <Bell size={14} />
              {unreadCount > 0 && (
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#f87171]/20 text-[#f87171] tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => game.navigateTo('profile', 'settings')}
              aria-label="Open Settings"
              title="Settings"
              className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                game.section === 'profile' && game.profileTab === 'settings'
                  ? 'bg-[#e5b85c] text-[#090c12] border-[#e5b85c]'
                  : 'bg-[#111622] border-white/[0.08] text-[#cbd5e1] hover:border-white/[0.2] hover:text-white'
              }`}
            >
              <Settings size={15} />
            </button>
          </div>
        </header>

        {/* Active Dedicated Workspace View — Strictly 8 Main Game Sections */}
        <main
          className={`flex-1 w-full max-w-[1440px] mx-auto px-6 ${
            state.compactMode ? 'py-4' : 'py-5 pb-10'
          }`}
        >
          {game.section === 'home' && <HomeView game={game} />}
          {game.section === 'empire' && <EmpireHubView game={game} />}
          {game.section === 'markets' && <MarketsHubView game={game} />}
          {game.section === 'vehicles' && <VehiclesHubView game={game} />}
          {game.section === 'records' && <RecordsHubView game={game} />}
          {game.section === 'profile' && <ProfileHubView game={game} />}
          {game.section === 'help_support' && <HelpSupportHubView game={game} />}
          {game.section === 'mobile' && <MobilePhoneWorkspace game={game} desktop />}
        </main>
      </div>

      <NotificationsModal game={game} />

      <ToastBar toasts={game.toasts} onDismiss={game.dismissToast} />
    </div>
  );
};
