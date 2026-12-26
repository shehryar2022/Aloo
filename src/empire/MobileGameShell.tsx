import React, { useEffect, useState } from 'react';
import {
  Bell,
  Briefcase,
  Car,
  FileText,
  HelpCircle,
  Home,
  LineChart,
  Menu,
  Smartphone,
  UserCheck,
  X,
} from 'lucide-react';
import { formatCompactCurrency } from './config';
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

interface MobileGameShellProps {
  game: EmpireGameController;
}

interface MainSectionDrawerItem {
  id: MainSectionId;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
}

const MAIN_SECTIONS: MainSectionDrawerItem[] = [
  {
    id: 'home',
    label: 'Home',
    subtitle: 'Executive dashboard & cashflow',
    icon: <Home size={18} />,
  },
  {
    id: 'empire',
    label: 'Empire',
    subtitle: '10 businesses & real estate',
    icon: <Briefcase size={18} />,
  },
  {
    id: 'markets',
    label: 'Markets',
    subtitle: 'Stock & crypto exchanges',
    icon: <LineChart size={18} />,
  },
  {
    id: 'vehicles',
    label: 'Vehicles',
    subtitle: 'Dealership & private garage',
    icon: <Car size={18} />,
  },
  {
    id: 'records',
    label: 'My Records',
    subtitle: 'Receipts & ownership deeds',
    icon: <FileText size={18} />,
  },
  {
    id: 'profile',
    label: 'Profile',
    subtitle: 'Stats, leaderboard & settings',
    icon: <UserCheck size={18} />,
  },
  {
    id: 'help_support',
    label: 'Help & Support',
    subtitle: "What's new & issue reports",
    icon: <HelpCircle size={18} />,
  },
  {
    id: 'mobile',
    label: 'Mobile',
    subtitle: 'Personal smartphone & EMPIRE PAY',
    icon: <Smartphone size={18} />,
  },
];

const SECONDARY_SECTIONS: MainSectionId[] = [
  'vehicles',
  'records',
  'profile',
  'help_support',
];

export const MobileGameShell: React.FC<MobileGameShellProps> = ({ game }) => {
  const state = game.state!;
  const [drawerOpen, setDrawerOpen] = useState(false);

  const unreadCount = game.summary.unreadNotifs;
  const isMobilePhone = game.section === 'mobile';
  const activeMeta =
    MAIN_SECTIONS.find((s) => s.id === game.section) || MAIN_SECTIONS[0];

  useEffect(() => {
    setDrawerOpen(false);
    if (game.section !== 'mobile') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [game.section]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleSelectSection = (id: MainSectionId) => {
    setDrawerOpen(false);
    if (id === 'mobile') {
      game.openMobileLauncher();
    } else {
      game.navigateTo(id);
    }
  };

  const isMenuActive =
    drawerOpen || SECONDARY_SECTIONS.includes(game.section);

  return (
    <div
      className={`w-full be-navy-canvas text-[#f3f5f8] flex flex-col ${
        isMobilePhone ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh] overflow-x-clip'
      }`}
    >
      {/* Compact 48px Top Header for the 7 Main Sections (MOBILE renders full smartphone chrome) */}
      {!isMobilePhone && (
        <header className="sticky top-0 z-40 bg-[#0c1018]/92 backdrop-blur-md border-b border-white/[0.08] pt-[env(safe-area-inset-top)]">
          <div className="px-3.5 h-12 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#e5b85c]/12 border border-[#e5b85c]/45 flex items-center justify-center font-[Outfit,sans-serif] font-extrabold text-[11px] text-[#e5b85c] shrink-0">
                BE
              </div>
              <div className="min-w-0 leading-tight">
                <div className="font-[Outfit,sans-serif] text-[13px] font-bold tracking-tight text-white truncate">
                  {activeMeta.label}
                </div>
                <div className="text-[10px] text-[#94a3b8] truncate">
                  Business Empire · {game.isOnline ? 'Live' : 'Offline'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div
                className="px-2.5 py-1 rounded-lg bg-[#111622] border border-white/[0.08] text-right leading-tight"
                aria-label="Net Worth summary"
              >
                <span className="block text-[8.5px] uppercase tracking-wider text-[#94a3b8]">
                  Net Worth
                </span>
                <span className="font-mono tabular-nums text-[11px] font-bold text-[#34d399]">
                  {formatCompactCurrency(game.summary.netWorth, 'whiteCash').replace(
                    /^WC\s*/,
                    '',
                  )}
                </span>
              </div>

              <button
                type="button"
                onClick={() => game.setNotificationsOpen(true)}
                aria-label="Notifications"
                className="relative w-11 h-11 rounded-lg bg-[#111622] border border-white/[0.08] flex items-center justify-center text-[#cbd5e1] active:scale-95 transition"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#f87171] text-[#090c12] text-[9px] font-bold leading-[15px] text-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Workspace across the 8 Main Game Sections */}
      {isMobilePhone ? (
        <div className="flex-1 min-h-0 flex flex-col px-1.5 pt-[calc(6px+env(safe-area-inset-top))] pb-[calc(62px+env(safe-area-inset-bottom))]">
          <MobilePhoneWorkspace game={game} />
        </div>
      ) : (
        <main
          className={`flex-1 w-full px-3.5 ${
            state.compactMode ? 'pt-3' : 'pt-4'
          } pb-[calc(76px+env(safe-area-inset-bottom))] overflow-x-clip`}
        >
          {game.section === 'home' && <HomeView game={game} compact />}
          {game.section === 'empire' && <EmpireHubView game={game} compact />}
          {game.section === 'markets' && <MarketsHubView game={game} compact />}
          {game.section === 'vehicles' && <VehiclesHubView game={game} compact />}
          {game.section === 'records' && <RecordsHubView game={game} compact />}
          {game.section === 'profile' && <ProfileHubView game={game} compact />}
          {game.section === 'help_support' && <HelpSupportHubView game={game} compact />}
        </main>
      )}

      {/* Organized Game Sections Sheet (Access All 8 Main Sections Cleanly) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Game sections menu"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="bg-[#111622] rounded-t-3xl border-t border-white/[0.12] px-4 pt-2.5 pb-[calc(18px+env(safe-area-inset-bottom))] space-y-3.5 max-h-[84dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
              <div>
                <div className="text-[10px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
                  Navigation Directory
                </div>
                <div className="font-[Outfit,sans-serif] text-base font-bold text-white">
                  All Game Sections
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close sections menu"
                className="w-11 h-11 rounded-xl bg-[#161d2b] border border-white/[0.08] flex items-center justify-center text-[#94a3b8] hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {MAIN_SECTIONS.map((sec) => {
                const active = game.section === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectSection(sec.id)}
                    className={`min-h-[64px] rounded-xl p-3 text-left flex items-center gap-2.5 border transition-colors ${
                      active
                        ? 'bg-[#e5b85c]/12 border-[#e5b85c]/50 text-white'
                        : 'bg-[#161d2b] border-white/[0.08] text-[#f1f5f9] hover:border-white/[0.2]'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[#e5b85c]/20 text-[#e5b85c]'
                          : 'bg-white/[0.04] text-[#94a3b8]'
                      }`}
                    >
                      {sec.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold truncate">{sec.label}</span>
                      <span className="block text-[10px] text-[#94a3b8] truncate">
                        {sec.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sleek Edge-to-Edge 5-Tab Bottom Bar */}
      <nav
        aria-label="Mobile primary navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-[#0c1018]/95 backdrop-blur-md border-t border-white/[0.08] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-[58px]">
          <button
            type="button"
            onClick={() => handleSelectSection('home')}
            aria-current={game.section === 'home' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-[10px] font-semibold whitespace-nowrap transition-colors ${
              game.section === 'home'
                ? 'text-[#e5b85c]'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            {game.section === 'home' && (
              <span className="absolute top-0 left-3 right-3 h-[2px] rounded-b bg-[#e5b85c]" />
            )}
            <Home size={17} />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectSection('empire')}
            aria-current={game.section === 'empire' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-[10px] font-semibold whitespace-nowrap transition-colors ${
              game.section === 'empire'
                ? 'text-[#e5b85c]'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            {game.section === 'empire' && (
              <span className="absolute top-0 left-3 right-3 h-[2px] rounded-b bg-[#e5b85c]" />
            )}
            <Briefcase size={17} />
            <span>Empire</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectSection('markets')}
            aria-current={game.section === 'markets' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-[10px] font-semibold whitespace-nowrap transition-colors ${
              game.section === 'markets'
                ? 'text-[#e5b85c]'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            {game.section === 'markets' && (
              <span className="absolute top-0 left-3 right-3 h-[2px] rounded-b bg-[#e5b85c]" />
            )}
            <LineChart size={17} />
            <span>Markets</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectSection('mobile')}
            aria-current={game.section === 'mobile' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-[10px] font-semibold whitespace-nowrap transition-colors ${
              game.section === 'mobile'
                ? 'text-[#e5b85c]'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            {game.section === 'mobile' && (
              <span className="absolute top-0 left-3 right-3 h-[2px] rounded-b bg-[#e5b85c]" />
            )}
            <Smartphone size={17} />
            <span>Mobile</span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-expanded={drawerOpen}
            aria-label="Open all game sections"
            className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-[10px] font-semibold whitespace-nowrap transition-colors ${
              isMenuActive
                ? 'text-[#e5b85c]'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            {isMenuActive && (
              <span className="absolute top-0 left-3 right-3 h-[2px] rounded-b bg-[#e5b85c]" />
            )}
            <Menu size={17} />
            <span>Sections</span>
          </button>
        </div>
      </nav>

      <NotificationsModal game={game} />
      <ToastBar toasts={game.toasts} onDismiss={game.dismissToast} mobile />
    </div>
  );
};
