import React, { useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Bell,
  CreditCard,
  LayoutGrid,
  MessageSquare,
  Package,
  Radio,
  Settings,
  Signal,
  Users,
} from 'lucide-react';
import { PHONE_WALLPAPER_IMAGE } from '../assetsMap';
import { PREMIUM_THEMES } from '../config';
import type { MobilePhoneAppId } from '../types';
import type { EmpireGameController } from '../useEmpireGame';
import { EmpirePayView } from './views/EmpirePayView';
import {
  ContactsApp,
  MessagesApp,
  PhoneSettingsApp,
  SimMarketplaceApp,
  SimPackagesApp,
} from './views/MobilePhoneApps';

interface MobilePhoneWorkspaceProps {
  game: EmpireGameController;
  desktop?: boolean;
}

interface PhoneLauncherItem {
  id: MobilePhoneAppId;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  iconTone: string;
}

const SIX_PHONE_APPS: PhoneLauncherItem[] = [
  {
    id: 'empire_pay',
    label: 'EMPIRE PAY',
    subtitle: 'Wallet, Exchange & Bank',
    icon: <CreditCard size={24} />,
    iconTone: 'from-[#f1cc78] to-[#c7932b] text-[#090c12] border-[#f8df9c]/60',
  },
  {
    id: 'sim_marketplace',
    label: 'SIM MARKETPLACE',
    subtitle: 'Basic & Priority Lines',
    icon: <Radio size={24} />,
    iconTone: 'from-[#38bdf8] to-[#0284c7] text-white border-[#7dd3fc]/45',
  },
  {
    id: 'sim_packages',
    label: 'SIM PACKAGES',
    subtitle: 'Daily, Weekly & Monthly',
    icon: <Package size={24} />,
    iconTone: 'from-[#2dd4bf] to-[#0f766e] text-white border-[#5eead4]/45',
  },
  {
    id: 'contacts',
    label: 'CONTACTS',
    subtitle: 'Players & Directory',
    icon: <Users size={24} />,
    iconTone: 'from-[#818cf8] to-[#4338ca] text-white border-[#a5b4fc]/45',
  },
  {
    id: 'messages',
    label: 'MESSAGES',
    subtitle: 'Direct Conversations',
    icon: <MessageSquare size={24} />,
    iconTone: 'from-[#34d399] to-[#059669] text-white border-[#6ee7b7]/45',
  },
  {
    id: 'phone_settings',
    label: 'PHONE SETTINGS',
    subtitle: 'Alerts, SIM & Privacy',
    icon: <Settings size={24} />,
    iconTone: 'from-[#334155] to-[#0f172a] text-[#e5b85c] border-white/[0.16]',
  },
];

export const MobilePhoneWorkspace: React.FC<MobilePhoneWorkspaceProps> = ({ game, desktop }) => {
  const state = game.state!;
  const appScrollRef = useRef<HTMLDivElement | null>(null);
  const simStatus = game.summary.simStatus;
  const unreadNotifs = game.summary.unreadNotifs;

  const unreadMsgCount = useMemo(() => {
    let readMap: Record<string, number> = {};
    try {
      const raw = localStorage.getItem(`be_msg_read_map_${state.uid}`);
      if (raw) readMap = JSON.parse(raw) as Record<string, number>;
    } catch {
      readMap = {};
    }
    return state.messages.filter((m) => {
      if (m.fromUid === state.uid || state.blockedUids.includes(m.fromUid)) return false;
      return m.tsMs > (readMap[m.fromUid] || 0);
    }).length;
  }, [state.messages, state.uid, state.blockedUids]);

  const theme =
    PREMIUM_THEMES.find((t) => t.id === state.activeThemeId) || PREMIUM_THEMES[0];

  const activeConfig =
    SIX_PHONE_APPS.find((item) => item.id === game.mobilePhoneApp) || SIX_PHONE_APPS[0];

  useEffect(() => {
    if (game.mobilePhoneScreen === 'app' && appScrollRef.current) {
      appScrollRef.current.scrollTop = 0;
    }
  }, [game.mobilePhoneScreen, game.mobilePhoneApp]);

  const timeFormatted = new Date(game.nowMs).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const dateFormatted = new Date(game.nowMs).toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const renderAppScreen = () => {
    switch (game.mobilePhoneApp) {
      case 'empire_pay':
        return <EmpirePayView game={game} compact />;
      case 'sim_marketplace':
        return <SimMarketplaceApp game={game} />;
      case 'sim_packages':
        return <SimPackagesApp game={game} />;
      case 'contacts':
        return <ContactsApp game={game} />;
      case 'messages':
        return <MessagesApp game={game} />;
      case 'phone_settings':
        return <PhoneSettingsApp game={game} />;
      default:
        return <EmpirePayView game={game} compact />;
    }
  };

  const frameSizeClass = desktop
    ? game.mobilePhoneScreen === 'launcher'
      ? 'max-w-[420px] w-full mx-auto min-h-[650px]'
      : 'max-w-[960px] w-full mx-auto min-h-[680px]'
    : 'flex-1 min-h-0 w-full';

  const hasCustomTheme = Boolean(state.activeThemeId && state.activeThemeId !== 'obsidian_gold');

  return (
    <div
      className={`${frameSizeClass} relative flex flex-col rounded-[32px] border-2 border-white/[0.14] be-phone-wallpaper shadow-[0_28px_72px_rgba(0,0,0,0.82)] overflow-hidden transition-all duration-200`}
      style={{
        backgroundImage: hasCustomTheme
          ? `linear-gradient(175deg, rgba(9,12,18,0.68), rgba(9,12,18,0.94)), ${theme.surface}`
          : undefined,
      }}
    >
      {!hasCustomTheme && (
        <>
          <img
            src={PHONE_WALLPAPER_IMAGE}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#090c12]/80 via-[#090c12]/72 to-[#090c12]/94 pointer-events-none"
          />
        </>
      )}

      {/* Smartphone Status Area */}
      <div className="relative z-10 h-11 px-4 bg-[#090c12]/85 backdrop-blur-md border-b border-white/[0.08] flex items-center justify-between gap-2 text-[11px] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono font-semibold text-white tabular-nums">{timeFormatted}</span>
          <span className="text-[#94a3b8] truncate">· Downfall OS</span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-[#cbd5e1]">
            <Signal
              size={12}
              className={simStatus.active ? 'text-[#34d399]' : 'text-[#64748b]'}
            />
            <span className="max-w-[92px] truncate">
              {simStatus.active ? state.activeSim?.name : 'No SIM'}
            </span>
          </span>
          <span className="text-[10px] font-mono text-[#64748b]">
            {game.isOnline ? '5G' : 'Offline'}
          </span>
          <button
            type="button"
            onClick={() => game.setNotificationsOpen(true)}
            aria-label="Open notifications"
            className="relative min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-[#cbd5e1] hover:bg-white/[0.06]"
          >
            <Bell size={15} />
            {unreadNotifs > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#f87171] text-[#090c12] text-[8px] font-bold leading-[14px] text-center">
                {unreadNotifs > 9 ? '9+' : unreadNotifs}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* SMARTPHONE HOME SCREEN LAUNCHER (EXACTLY 6 APPS) */}
      {game.mobilePhoneScreen === 'launcher' && (
        <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-5 pt-5 pb-5 flex flex-col justify-between gap-5 be-launcher-enter">
          <div className="space-y-6">
            {/* Phone Lock/Home Clock & Carrier Widget */}
            <div className="rounded-2xl bg-[#111622]/85 backdrop-blur-md border border-white/[0.08] p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono tabular-nums text-2xl font-bold text-white leading-none">
                  {timeFormatted}
                </div>
                <div className="text-[11px] text-[#94a3b8] mt-1">{dateFormatted}</div>
              </div>
              <div className="text-right min-w-0">
                <div className="text-xs font-semibold text-white truncate">{state.username}</div>
                <div className="text-[10.5px] font-mono text-[#e5b85c] truncate">
                  {simStatus.active
                    ? `${state.activeSim?.tradesRemaining}T · ${state.activeSim?.messagesRemaining} SMS`
                    : 'No Active SIM'}
                </div>
              </div>
            </div>

            {/* Organized 6-App Icon Grid */}
            <div>
              <div className="flex items-center justify-between px-1 mb-3.5">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#94a3b8]">
                  Phone Applications
                </span>
                <span className="text-[10px] font-mono text-[#64748b]">6 Apps</span>
              </div>

              <div className="grid grid-cols-3 gap-x-3 gap-y-5">
                {SIX_PHONE_APPS.map((app) => {
                  const badgeCount = app.id === 'messages' ? unreadMsgCount : 0;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => game.openMobileApp(app.id)}
                      aria-label={`Open ${app.label}`}
                      className="min-h-[96px] flex flex-col items-center justify-start gap-2 rounded-2xl p-1.5 hover:bg-white/[0.04] active:scale-95 transition"
                    >
                      <div
                        className={`relative w-[58px] h-[58px] rounded-[18px] bg-gradient-to-br border shadow-[0_10px_22px_rgba(0,0,0,0.55)] flex items-center justify-center ${app.iconTone}`}
                      >
                        {app.icon}
                        {badgeCount > 0 && (
                          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#f87171] text-[#090c12] text-[10px] font-bold flex items-center justify-center border-2 border-[#090c12]">
                            {badgeCount > 9 ? '9+' : badgeCount}
                          </span>
                        )}
                      </div>
                      <span className="text-[10.5px] font-semibold leading-[1.2] text-[#e2e8f0] text-center break-words">
                        {app.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Subtle Smartphone Footer Indicator */}
          <div className="rounded-xl bg-[#111622]/85 backdrop-blur-md border border-white/[0.08] px-3.5 py-2.5 flex items-center justify-between text-[11px] text-[#94a3b8]">
            <span>Personal Device · {theme.name}</span>
            <span className="font-mono text-[#e5b85c]">
              {state.contacts.length} {state.contacts.length === 1 ? 'contact' : 'contacts'}
            </span>
          </div>
        </div>
      )}

      {/* DEDICATED APPLICATION SCREEN */}
      {game.mobilePhoneScreen === 'app' && (
        <>
          <div className="relative z-10 h-12 px-2.5 bg-[#0c1018]/95 backdrop-blur-md border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={game.goBackMobilePhone}
              aria-label="Back"
              className="min-h-[44px] px-2.5 rounded-lg flex items-center gap-1 text-xs font-semibold text-[#cbd5e1] hover:bg-white/[0.06] active:scale-95 transition shrink-0"
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 rounded-md bg-[#161d2b] border border-white/[0.1] flex items-center justify-center text-[#e5b85c] shrink-0">
                {React.cloneElement(
                  activeConfig.icon as React.ReactElement<{ size?: number }>,
                  { size: 13 },
                )}
              </span>
              <div className="text-xs font-bold tracking-wide text-white truncate">
                {activeConfig.label}
              </div>
            </div>

            <button
              type="button"
              onClick={game.openMobileLauncher}
              aria-label="Return to smartphone home screen"
              title="Phone Home"
              className="min-h-[44px] min-w-[44px] px-2.5 rounded-lg flex items-center justify-center gap-1 text-xs font-semibold text-[#e5b85c] hover:bg-white/[0.06] active:scale-95 transition shrink-0"
            >
              <LayoutGrid size={16} />
              <span className="hidden sm:inline">Phone Home</span>
            </button>
          </div>

          <div
            key={game.mobilePhoneApp}
            ref={appScrollRef}
            className="relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-clip px-3 sm:px-4 py-3.5 be-app-enter"
          >
            {renderAppScreen()}
          </div>
        </>
      )}
    </div>
  );
};
