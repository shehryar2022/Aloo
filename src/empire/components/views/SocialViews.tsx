import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  CheckCheck,
  Copy,
  Globe,
  HelpCircle,
  Landmark,
  Link2,
  LogOut,
  Music,
  Palette,
  RefreshCw,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trophy,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  BANK_UPGRADE_TIERS,
  BE_ECONOMY_CONFIG,
  WHATS_NEW_RELEASES,
  formatCurrency,
} from '../../config';
import { computeEmpireAchievements, getBankHourlyRate } from '../../engine';
import type { EmpireGameController } from '../../useEmpireGame';
import type {
  EconomyAdminOverrides,
  EmpireNotification,
  ErrorReportEntry,
  LeaderboardEntry,
  MainSectionId,
  MobilePhoneAppId,
} from '../../types';

interface ViewProps {
  game: EmpireGameController;
  compact?: boolean;
}

/* ==================== F. BANK (PERSONAL WHITE CASH BANKING — SEPARATE FROM BANK BUSINESS) ==================== */
export const BankView: React.FC<ViewProps> = ({ game }) => {
  const { state, economyOverrides, actions } = game;
  const [amountInput, setAmountInput] = useState('1000');
  const [historyTab, setHistoryTab] = useState<'deposits' | 'withdrawals' | 'interest'>('deposits');
  if (!state) return null;

  const rate = getBankHourlyRate(state.bank.upgradeLevel, economyOverrides);
  const currentTier = BANK_UPGRADE_TIERS[state.bank.upgradeLevel] || BANK_UPGRADE_TIERS[0];
  const nextTier = BANK_UPGRADE_TIERS[state.bank.upgradeLevel + 1] || null;
  const amt = Math.max(0, Math.floor(Number(amountInput) || 0));

  const bankLogs = state.transactions.filter((t) =>
    historyTab === 'deposits'
      ? t.kind === 'bank_deposit'
      : historyTab === 'withdrawals'
        ? t.kind === 'bank_withdraw'
        : t.kind === 'bank_interest',
  );

  return (
    <div className="space-y-4">
      <div className="be-glass rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#161d2b] border border-white/[0.1] flex items-center justify-center text-[#e5b85c]">
              <Landmark size={24} />
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
                Personal Reserve Vault
              </div>
              <h2 className="font-[Outfit,sans-serif] text-xl font-bold text-white">
                Business Empire Bank
              </h2>
              <p className="text-xs text-[#94a3b8]">
                {currentTier.label} · {(rate * 100).toFixed(2)}%/hr simple interest strictly on deposited principal
              </p>
            </div>
          </div>
          <div className="be-clay-card rounded-2xl px-4 py-2.5 text-right">
            <div className="text-[11px] text-[#64748b]">Pocket White Cash</div>
            <div className="font-mono tabular-nums text-base font-bold text-[#34d399]">
              {formatCurrency(state.whiteCash, 'whiteCash')}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="be-clay-card rounded-2xl p-4">
            <div className="text-xs text-[#94a3b8]">Deposited Principal</div>
            <div className="font-mono tabular-nums text-xl font-bold text-white mt-1">
              {formatCurrency(state.bank.principalWhiteCash, 'whiteCash')}
            </div>
          </div>
          <div className="be-clay-card rounded-2xl p-4">
            <div className="text-xs text-[#94a3b8]">Accrued Simple Interest</div>
            <div className="font-mono tabular-nums text-xl font-bold text-[#34d399] mt-1">
              {formatCurrency(state.bank.accruedInterestWhiteCash, 'whiteCash')}
            </div>
          </div>
          <div className="be-clay-card rounded-2xl p-4">
            <div className="text-xs text-[#94a3b8]">Lifetime Interest Paid</div>
            <div className="font-mono tabular-nums text-xl font-bold text-[#e5b85c] mt-1">
              {formatCurrency(state.bank.lifetimeInterestWhiteCash, 'whiteCash')}
            </div>
          </div>
        </div>

        {/* Quick Preset Chips + Action Controls */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {[500, 2500, 10000, 50000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmountInput(String(preset))}
                className="px-3 py-1.5 rounded-lg bg-[#0c1018] border border-white/[0.08] text-[11px] font-mono text-[#cbd5e1] hover:border-[#e5b85c]/50 transition"
              >
                WC {preset.toLocaleString()}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAmountInput(String(Math.floor(state.whiteCash)))}
              className="px-3 py-1.5 rounded-lg bg-[#0c1018] border border-white/[0.08] text-[11px] font-mono text-[#34d399] hover:border-[#34d399]/50 transition"
            >
              Max Pocket
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto_auto] gap-2.5 items-center">
            <input
              type="number"
              min={1}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              aria-label="Bank transfer amount in White Cash"
              className="min-h-[46px] rounded-xl bg-[#0c1018] border border-white/[0.1] px-4 font-mono text-sm text-white focus:outline-none focus:border-[#e5b85c]"
            />
            <button
              type="button"
              disabled={amt < 1}
              onClick={() => void actions.bankDeposit(amt)}
              className="be-clay-btn min-h-[46px] px-5 bg-[#22c55e] text-[#05120a] text-xs font-bold disabled:opacity-45"
            >
              Deposit WC
            </button>
            <button
              type="button"
              disabled={amt < 1 || state.bank.principalWhiteCash < amt}
              onClick={() => void actions.bankWithdraw(amt)}
              className="be-clay-btn min-h-[46px] px-5 bg-[#161d2b] border border-white/[0.08] text-white text-xs font-semibold disabled:opacity-45"
            >
              Withdraw
            </button>
            <button
              type="button"
              disabled={state.bank.accruedInterestWhiteCash <= 0}
              onClick={() => void actions.bankClaimInterest()}
              className="be-gold-btn min-h-[46px] px-5 text-xs font-bold disabled:opacity-45"
            >
              Claim Interest
            </button>
          </div>
        </div>

        {nextTier && (
          <div className="be-clay-card rounded-2xl p-4 border-[#e5b85c]/35 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <div className="font-semibold text-white">
                Upgrade Vault Charter → {nextTier.label} ({(nextTier.hourlyRate * 100).toFixed(2)}%/hr)
              </div>
              <div className="text-[#94a3b8] mt-0.5">{nextTier.description}</div>
            </div>
            <button
              type="button"
              onClick={() =>
                actions.requestPurchase({
                  action: 'bank_upgrade',
                  itemId: `bank_tier_${nextTier.level}`,
                  itemName: nextTier.label,
                  itemCategory: 'Banking Charter Upgrade',
                  itemDescription: nextTier.description,
                  currency: 'be',
                  amount: nextTier.beCost,
                  payload: {},
                })
              }
              className="be-gold-btn min-h-[42px] px-4 text-xs font-bold"
            >
              Upgrade ({formatCurrency(nextTier.beCost, 'be')})
            </button>
          </div>
        )}
      </div>

      {/* Bank Ledgers */}
      <div className="be-glass rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap gap-2">
          {(['deposits', 'withdrawals', 'interest'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setHistoryTab(t)}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold capitalize transition ${
                historyTab === t
                  ? 'be-gold-btn'
                  : 'bg-[#0c1018] border border-white/[0.08] text-[#94a3b8] hover:text-white'
              }`}
            >
              {t} History
            </button>
          ))}
        </div>
        {bankLogs.length === 0 ? (
          <div className="text-xs text-[#64748b] py-4 text-center">No {historyTab} entries yet.</div>
        ) : (
          <div className="space-y-2">
            {bankLogs.slice(0, 25).map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#0c1018] border border-white/[0.08] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <div className="text-white font-medium">{entry.label}</div>
                  <div className="text-[11px] text-[#64748b]">
                    {new Date(entry.tsMs).toLocaleString()}
                  </div>
                </div>
                <span className="font-mono tabular-nums font-bold text-white shrink-0">
                  {formatCurrency(Math.abs(entry.amount), entry.currency)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== N. LEADERBOARD (NO LEVEL / NO XP / NO RANK SYSTEM) ==================== */
type LeaderboardCategory = 'netWorth' | 'businesses' | 'stocks' | 'crypto' | 'properties';

function getCategoryScore(row: LeaderboardEntry, cat: LeaderboardCategory): number {
  switch (cat) {
    case 'businesses':
      return row.businessCount || 0;
    case 'stocks':
      return row.stockValueWhiteCash || 0;
    case 'crypto':
      return row.cryptoValueBlackCash || 0;
    case 'properties':
      return row.propertyCount || 0;
    default:
      return row.netWorthWhiteCash || 0;
  }
}

export const LeaderboardView: React.FC<ViewProps> = ({ game }) => {
  const { leaderboard, lbLoading, actions } = game;
  const [cat, setCat] = useState<LeaderboardCategory>('netWorth');

  const sorted = useMemo(
    () => [...leaderboard].sort((a, b) => getCategoryScore(b, cat) - getCategoryScore(a, cat)),
    [leaderboard, cat],
  );

  return (
    <div className="space-y-4">
      <div className="be-glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
            Public Valuation Index
          </div>
          <h2 className="font-[Outfit,sans-serif] text-xl font-bold text-white">
            Global Empire Standings
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Compare verified net worth, businesses, stock &amp; crypto holdings, and real estate — private cash &amp; deeds stay hidden.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void actions.refreshLeaderboard()}
          className="be-gold-btn min-h-[42px] px-4 text-xs font-bold flex items-center gap-1.5"
        >
          <RefreshCw size={14} className={lbLoading ? 'animate-spin' : ''} />
          <span>Refresh Standings</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'netWorth', label: 'Net Worth' },
            { id: 'businesses', label: 'Businesses' },
            { id: 'stocks', label: 'Stock Portfolio' },
            { id: 'crypto', label: 'Crypto Portfolio' },
            { id: 'properties', label: 'Properties' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCat(tab.id)}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition ${
              cat === tab.id
                ? 'be-gold-btn'
                : 'bg-[#0c1018] border border-white/[0.08] text-[#94a3b8] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-2.5">
        {sorted.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#94a3b8]">
            <Trophy size={28} className="mx-auto text-[#e5b85c] mb-2" />
            Sign in with Google or stay online to synchronize live global standings.
          </div>
        ) : (
          sorted.map((row, idx) => {
            let rightLabel = formatCurrency(row.netWorthWhiteCash, 'whiteCash');
            if (cat === 'businesses') rightLabel = `${row.businessCount} Businesses`;
            else if (cat === 'properties') rightLabel = `${row.propertyCount} Properties`;
            else if (cat === 'stocks') {
              rightLabel = formatCurrency(row.stockValueWhiteCash || 0, 'whiteCash');
            } else if (cat === 'crypto') {
              rightLabel = formatCurrency(row.cryptoValueBlackCash || 0, 'blackCash');
            }

            return (
              <div
                key={row.uid}
                className={`rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-3 transition ${
                  row.isSelf
                    ? 'be-glass-active'
                    : 'bg-[#0c1018] border border-white/[0.08]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-[#161d2b] border border-white/[0.08] flex items-center justify-center font-mono text-xs font-bold text-[#e5b85c] shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {row.username} {row.isSelf ? '(You)' : ''}
                    </div>
                    <div className="text-[11px] text-[#94a3b8]">
                      {row.businessCount} businesses · {row.propertyCount} properties
                      {typeof row.vehicleCount === 'number' ? ` · ${row.vehicleCount} vehicles` : ''}
                    </div>
                  </div>
                </div>
                <div className="font-mono tabular-nums text-sm font-bold text-[#34d399] shrink-0">
                  {rightLabel}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* ==================== O. PROFILE & ACHIEVEMENTS (STRICTLY NO LEVEL / NO XP / NO RANK) ==================== */
export const ProfileView: React.FC<ViewProps> = ({ game }) => {
  const { state, summary, isAnonymousOrGuest, notify, navigateTo } = game;
  if (!state) return null;

  const copyUid = () => {
    try {
      void navigator.clipboard.writeText(state.uid);
      notify('Player UID copied.', 'success');
    } catch {
      notify('Copy unavailable on this browser.', 'info');
    }
  };

  return (
    <div className="space-y-4">
      <div className="be-glass rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[11px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
            Operator Dossier
          </div>
          <h2 className="font-[Outfit,sans-serif] text-2xl font-bold text-white">
            {state.username}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#94a3b8]">
            <span className="font-mono">UID: {state.uid}</span>
            <button
              type="button"
              onClick={copyUid}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#161d2b] border border-white/[0.08] text-[#cbd5e1] hover:text-white"
            >
              <Copy size={11} />
              <span>Copy</span>
            </button>
            <span className="inline-flex items-center gap-1 text-[#34d399] font-medium">
              <ShieldCheck size={12} />
              <span>{isAnonymousOrGuest ? 'Guest Session' : 'Google Linked'}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs w-full lg:w-auto">
          <div className="be-clay-card rounded-2xl p-3.5">
            <div className="text-[#64748b]">Net Worth</div>
            <div className="font-mono tabular-nums font-bold text-white mt-0.5">
              {formatCurrency(summary.netWorth, 'whiteCash')}
            </div>
          </div>
          <div className="be-clay-card rounded-2xl p-3.5">
            <div className="text-[#64748b]">Businesses</div>
            <div className="font-mono tabular-nums font-bold text-[#e5b85c] mt-0.5">
              {state.businesses.length}
            </div>
          </div>
          <div className="be-clay-card rounded-2xl p-3.5">
            <div className="text-[#64748b]">Properties</div>
            <div className="font-mono tabular-nums font-bold text-[#34d399] mt-0.5">
              {state.properties.length}
            </div>
          </div>
          <div className="be-clay-card rounded-2xl p-3.5">
            <div className="text-[#64748b]">Fleet</div>
            <div className="font-mono tabular-nums font-bold text-white mt-0.5">
              {state.vehicles.length}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => navigateTo('profile', 'leaderboard')}
          className="be-clay-card rounded-2xl p-4 text-left hover:border-[#e5b85c]/50 transition flex items-center justify-between gap-2"
        >
          <div>
            <div className="text-sm font-bold text-white">Leaderboard</div>
            <div className="text-xs text-[#94a3b8]">Compare verified empire valuation</div>
          </div>
          <Trophy size={20} className="text-[#e5b85c] shrink-0" />
        </button>
        <button
          type="button"
          onClick={() => navigateTo('profile', 'achievements')}
          className="be-clay-card rounded-2xl p-4 text-left hover:border-[#e5b85c]/50 transition flex items-center justify-between gap-2"
        >
          <div>
            <div className="text-sm font-bold text-white">Achievements</div>
            <div className="text-xs text-[#94a3b8]">Track portfolio &amp; reserve milestones</div>
          </div>
          <Award size={20} className="text-[#34d399] shrink-0" />
        </button>
        <button
          type="button"
          onClick={() => navigateTo('profile', 'settings')}
          className="be-clay-card rounded-2xl p-4 text-left hover:border-[#e5b85c]/50 transition flex items-center justify-between gap-2"
        >
          <div>
            <div className="text-sm font-bold text-white">Settings &amp; Account</div>
            <div className="text-xs text-[#94a3b8]">Sound, interface density, language &amp; Google link</div>
          </div>
          <Settings size={20} className="text-[#e5b85c] shrink-0" />
        </button>
      </div>
    </div>
  );
};

export const AchievementsView: React.FC<ViewProps> = ({ game }) => {
  const { state, nowMs } = game;
  if (!state) return null;
  const achievements = computeEmpireAchievements(state, nowMs);
  const completedCount = achievements.filter((a) => a.done).length;

  return (
    <div className="be-glass rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-base font-semibold text-white">
          <Award size={18} className="text-[#e5b85c]" />
          <span>Empire Achievements &amp; Milestones</span>
        </div>
        <span className="font-mono text-xs text-[#94a3b8]">
          {completedCount} / {achievements.length} Earned
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {achievements.map((a) => (
          <div
            key={a.id}
            className={`be-clay-card rounded-2xl p-4 border ${
              a.done ? 'border-[#34d399]/40' : 'border-white/[0.06] opacity-80'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-semibold text-white">{a.title}</div>
              <span
                className={`text-[10px] font-bold tracking-wider uppercase ${
                  a.done ? 'text-[#34d399]' : 'text-[#64748b]'
                }`}
              >
                {a.done ? 'Earned' : 'In Progress'}
              </span>
            </div>
            <p className="text-xs text-[#94a3b8] mt-1.5">{a.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ==================== P. NOTIFICATIONS (BELL-TRIGGERED ALERT CENTER) ==================== */
type NotifCat = 'all' | 'business' | 'payment' | 'bank' | 'market' | 'system';

function categorizeNotif(n: EmpireNotification): Exclude<NotifCat, 'all'> {
  if (n.app === 'businesses' || /business|sector|be cycle|profit/i.test(n.title)) return 'business';
  if (n.app === 'bank' || /bank|interest|deposit/i.test(n.title)) return 'bank';
  if (n.app === 'markets' || n.app === 'stocks' || n.app === 'crypto' || /stock|crypto|market/i.test(n.title)) {
    return 'market';
  }
  if (
    n.app === 'empire_pay' ||
    n.app === 'purchase_history' ||
    n.app === 'records' ||
    /approved|declined|payment|upgrade|deed|transfer|empire pay/i.test(n.title)
  ) {
    return 'payment';
  }
  return 'system';
}

export function resolveNotifTarget(
  n: EmpireNotification,
): { section: MainSectionId; phoneApp?: MobilePhoneAppId; subTab?: string } | null {
  switch (n.app) {
    case 'home':
      return { section: 'home' };
    case 'empire_pay':
    case 'wallet':
      return { section: 'mobile', phoneApp: 'empire_pay', subTab: 'wallet' };
    case 'exchange':
      return { section: 'mobile', phoneApp: 'empire_pay', subTab: 'exchange' };
    case 'bank':
      return { section: 'mobile', phoneApp: 'empire_pay', subTab: 'bank' };
    case 'empire':
    case 'businesses':
      return { section: 'empire', subTab: 'businesses' };
    case 'properties':
      return { section: 'empire', subTab: 'properties' };
    case 'markets':
    case 'stocks':
      return { section: 'markets', subTab: 'stocks' };
    case 'crypto':
      return { section: 'markets', subTab: 'crypto' };
    case 'vehicles':
    case 'dealership':
      return { section: 'vehicles', subTab: 'dealership' };
    case 'garage':
      return { section: 'vehicles', subTab: 'garage' };
    case 'records':
    case 'purchase_history':
      return { section: 'records', subTab: 'purchases' };
    case 'documents':
      return { section: 'records', subTab: 'documents' };
    case 'profile':
      return { section: 'profile', subTab: 'overview' };
    case 'leaderboard':
      return { section: 'profile', subTab: 'leaderboard' };
    case 'settings':
      return { section: 'profile', subTab: 'settings' };
    case 'help_support':
    case 'whats_new':
      return { section: 'help_support', subTab: 'whats_new' };
    case 'support':
      return { section: 'help_support', subTab: 'support' };
    case 'mobile':
      return { section: 'mobile' };
    case 'phone':
    case 'messages':
      return { section: 'mobile', phoneApp: 'messages' };
    case 'contacts':
      return { section: 'mobile', phoneApp: 'contacts' };
    case 'sim_marketplace':
      return { section: 'mobile', phoneApp: 'sim_marketplace' };
    case 'sim_packages':
    case 'sim':
      return { section: 'mobile', phoneApp: 'sim_packages' };
    case 'phone_settings':
      return { section: 'mobile', phoneApp: 'phone_settings' };
    default:
      return null;
  }
}

export const NotificationsView: React.FC<ViewProps> = ({ game }) => {
  const { state, summary, actions, navigateTo, openMobileApp } = game;
  const [cat, setCat] = useState<NotifCat>('all');

  const notifs = state?.notifications || [];
  const filtered = useMemo(
    () => notifs.filter((n) => (cat === 'all' ? true : categorizeNotif(n) === cat)),
    [notifs, cat],
  );

  if (!state) return null;

  return (
    <div className="space-y-4">
      <div className="be-glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#e5b85c]/15 border border-[#e5b85c]/35 flex items-center justify-center text-[#e5b85c]">
            <Bell size={20} />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
              Alert Stream
            </div>
            <h2 className="font-[Outfit,sans-serif] text-xl font-bold text-white">
              Notifications ({summary.unreadNotifs} unread)
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={actions.markNotificationsRead}
          disabled={summary.unreadNotifs === 0}
          className="be-gold-btn min-h-[40px] px-4 text-xs font-bold flex items-center gap-1.5 disabled:opacity-45"
        >
          <CheckCheck size={14} />
          <span>Mark All Read</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: 'All Alerts' },
            { id: 'business', label: 'Business' },
            { id: 'payment', label: 'Payment & Deeds' },
            { id: 'bank', label: 'Banking' },
            { id: 'market', label: 'Markets' },
            { id: 'system', label: 'System' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCat(tab.id)}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition ${
              cat === tab.id
                ? 'be-gold-btn'
                : 'bg-[#0c1018] border border-white/[0.08] text-[#94a3b8] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-2.5">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#64748b]">
            No notifications in this category.
          </div>
        ) : (
          filtered.map((n) => {
            const target = resolveNotifTarget(n);
            return (
              <div
                key={n.id}
                className={`rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 border ${
                  n.read
                    ? 'bg-[#0c1018] border-white/[0.06]'
                    : 'bg-[#161d2b] border-l-2 border-l-[#e5b85c] border-white/[0.12]'
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    {!n.read && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#e5b85c]">
                        NEW ·
                      </span>
                    )}
                    <span className="text-sm font-semibold text-white">{n.title}</span>
                    <span className="text-[10px] uppercase tracking-wider text-[#64748b]">
                      · {categorizeNotif(n)}
                    </span>
                  </div>
                  <p className="text-xs text-[#cbd5e1]">{n.body}</p>
                  <div className="text-[11px] text-[#64748b]">
                    {new Date(n.tsMs).toLocaleString()}
                  </div>
                </div>
                {target && (
                  <button
                    type="button"
                    onClick={() => {
                      actions.markNotificationsRead();
                      if (target.phoneApp) {
                        openMobileApp(target.phoneApp, target.subTab);
                      } else {
                        navigateTo(target.section, target.subTab);
                      }
                    }}
                    className="min-h-[36px] px-3 rounded-xl bg-[#161d2b] border border-white/[0.1] text-xs font-semibold text-white inline-flex items-center gap-1 hover:border-[#e5b85c]"
                  >
                    <span>Open</span>
                    <ArrowUpRight size={13} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const NotificationsModal: React.FC<{ game: EmpireGameController }> = ({ game }) => {
  if (!game.notificationsOpen) return null;
  return (
    <div
      className="fixed inset-0 z-[75] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Notifications"
      onClick={() => game.setNotificationsOpen(false)}
    >
      <div
        className="be-glass w-full max-w-2xl max-h-[86dvh] rounded-3xl overflow-hidden flex flex-col border border-white/[0.12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-white/[0.08] bg-[#0c1018] flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Bell size={16} className="text-[#e5b85c]" />
            <span>Notification Center</span>
          </div>
          <button
            type="button"
            onClick={() => game.setNotificationsOpen(false)}
            aria-label="Close notifications"
            className="w-9 h-9 rounded-xl bg-[#161d2b] border border-white/[0.08] flex items-center justify-center text-[#94a3b8] hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto">
          <NotificationsView game={game} />
        </div>
      </div>
    </div>
  );
};

/* ==================== Q. SETTINGS (GRAPHICS, SOUND, MUSIC, LANGUAGE, ACCOUNT, THEMES, LEGACY) ==================== */
const AdminEconomyPanel: React.FC<{ game: EmpireGameController }> = ({ game }) => {
  const { adminEconomy, actions } = game;
  const [draft, setDraft] = useState<EconomyAdminOverrides>(() => ({ ...adminEconomy.overrides }));
  const [note, setNote] = useState('');

  React.useEffect(() => {
    setDraft({ ...adminEconomy.overrides });
  }, [adminEconomy.overrides]);

  if (!adminEconomy.authorized) return null;

  const numField = (
    key: keyof Omit<
      EconomyAdminOverrides,
      'activeMarketEventLabel' | 'updatedAtMs' | 'updatedByEmail'
    >,
    label: string,
    step: number,
    min: number,
    max: number,
  ) => (
    <label className="be-clay-card rounded-2xl p-3.5 text-xs space-y-1.5 block">
      <div className="text-[#94a3b8] font-medium">{label}</div>
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={Number(draft[key] ?? 0)}
        onChange={(e) =>
          setDraft((prev) => ({
            ...prev,
            [key]: Number(e.target.value),
          }))
        }
        className="w-full min-h-[38px] rounded-lg bg-[#0c1018] border border-white/[0.1] px-3 font-mono text-white"
      />
    </label>
  );

  return (
    <div className="be-glass rounded-2xl p-5 sm:p-6 space-y-4 border border-[#e5b85c]/40">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
            Server-Verified Admin Console
          </div>
          <h3 className="text-base font-bold text-white">Live Economy Tuning Controls</h3>
        </div>
        <button
          type="button"
          onClick={() => void actions.loadAdminEconomy()}
          className="min-h-[36px] px-3 rounded-xl bg-[#161d2b] border border-white/[0.1] text-xs text-white"
        >
          Reload Config
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {numField('businessPriceMult', 'Business Price Multiplier (0.5 - 3.0)', 0.05, 0.5, 3)}
        {numField('businessRevenueMult', 'Business Revenue Multiplier (0.5 - 2.5)', 0.05, 0.5, 2.5)}
        {numField('businessExpenseMult', 'Business Expense Multiplier (0.5 - 2.5)', 0.05, 0.5, 2.5)}
        {numField('propertyPriceMult', 'Property Price Multiplier (0.5 - 3.0)', 0.05, 0.5, 3)}
        {numField('propertyRentMult', 'Property Rent Multiplier (0.5 - 2.5)', 0.05, 0.5, 2.5)}
        {numField('bankInterestBonusPct', 'Bank Interest Bonus (0 - 0.5)', 0.05, 0, 0.5)}
        {numField('stockVolatilityMult', 'Stock Volatility Multiplier (0.4 - 2.5)', 0.1, 0.4, 2.5)}
        {numField('cryptoVolatilityMult', 'Crypto Volatility Multiplier (0.4 - 2.5)', 0.1, 0.4, 2.5)}
        {numField('stockFeeRate', 'Stock Trading Fee Rate (0 - 0.05)', 0.001, 0, 0.05)}
        {numField('cryptoFeeRate', 'Crypto Trading Fee Rate (0 - 0.05)', 0.001, 0, 0.05)}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <input
          type="text"
          maxLength={64}
          placeholder="Optional global market event headline override"
          value={draft.activeMarketEventLabel || ''}
          onChange={(e) =>
            setDraft((prev) => ({
              ...prev,
              activeMarketEventLabel: e.target.value,
            }))
          }
          className="min-h-[42px] rounded-xl bg-[#0c1018] border border-white/[0.1] px-3.5 text-white"
        />
        <input
          type="text"
          maxLength={140}
          placeholder="Audit log note (e.g., Holiday volatility rebalance)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="min-h-[42px] rounded-xl bg-[#0c1018] border border-white/[0.1] px-3.5 text-white"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={adminEconomy.saving}
          onClick={() =>
            void actions.saveAdminEconomy(draft, note.trim() || 'Admin economy update')
          }
          className="be-gold-btn min-h-[42px] px-5 text-xs font-bold disabled:opacity-50"
        >
          {adminEconomy.saving ? 'Saving…' : 'Save Economy Config & Audit'}
        </button>
      </div>

      {adminEconomy.auditLogs.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-white/[0.08]">
          <div className="text-xs font-semibold text-[#94a3b8]">Recent Admin Audit Log</div>
          {adminEconomy.auditLogs.slice(0, 6).map((log) => (
            <div
              key={log.id}
              className="rounded-xl bg-[#0c1018] border border-white/[0.08] px-3 py-2 text-[11px] flex flex-wrap justify-between gap-2"
            >
              <span className="text-white">{log.summary}</span>
              <span className="font-mono text-[#64748b]">
                {new Date(log.tsMs).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const SettingsView: React.FC<ViewProps> = ({ game }) => {
  const { state, isAnonymousOrGuest, authBusy, actions, linkGoogle, logout, openMobileApp } = game;
  const [nameInput, setNameInput] = useState(state?.username || '');
  if (!state) return null;

  const lang = state.language || 'en';
  const musicOn = state.musicEnabled ?? false;
  const compactOn = state.compactMode ?? false;

  return (
    <div className="space-y-4">
      <div className="be-glass rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5 text-lg font-bold text-white">
          <Settings size={20} className="text-[#e5b85c]" />
          <span>Account &amp; Game Settings</span>
        </div>

        {/* Display Name */}
        <div className="flex flex-wrap gap-2.5 items-center">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            maxLength={20}
            aria-label="Operator display name"
            className="flex-1 min-w-[200px] min-h-[44px] rounded-xl bg-[#0c1018] border border-white/[0.1] px-3.5 text-sm text-white focus:outline-none focus:border-[#e5b85c]"
          />
          <button
            type="button"
            onClick={() => actions.updateUsername(nameInput)}
            className="be-gold-btn min-h-[44px] px-5 text-xs font-bold"
          >
            Save Name
          </button>
        </div>

        {/* Game Preferences Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={actions.toggleSound}
            className="be-clay-card rounded-2xl p-4 text-left flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                {state.soundEnabled ? (
                  <Volume2 size={14} className="text-[#34d399]" />
                ) : (
                  <VolumeX size={14} className="text-[#f87171]" />
                )}
                Terminal &amp; UI Sound
              </div>
              <div className="text-[11px] text-[#94a3b8] mt-0.5">
                {state.soundEnabled ? 'NFC chimes & clicks enabled' : 'Muted'}
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#e5b85c]">
              {state.soundEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={actions.toggleMusic}
            className="be-clay-card rounded-2xl p-4 text-left flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Music size={14} className="text-[#e5b85c]" />
                Ambient Music
              </div>
              <div className="text-[11px] text-[#94a3b8] mt-0.5">
                {musicOn ? 'Background atmosphere on' : 'Music off'}
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#e5b85c]">
              {musicOn ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={actions.toggleCompactMode}
            className="be-clay-card rounded-2xl p-4 text-left flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Palette size={14} className="text-[#e5b85c]" />
                Interface Density
              </div>
              <div className="text-[11px] text-[#94a3b8] mt-0.5">
                {compactOn ? 'Compact cards enabled' : 'Standard spacious layout'}
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-[#e5b85c]">
              {compactOn ? 'COMPACT' : 'NORMAL'}
            </span>
          </button>

          <div className="be-clay-card rounded-2xl p-4 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Globe size={14} className="text-[#e5b85c]" />
                Language
              </div>
              <div className="text-[11px] text-[#94a3b8] mt-0.5">Display locale</div>
            </div>
            <select
              value={lang}
              onChange={(e) =>
                actions.setLanguage(
                  e.target.value === 'ur' ? 'ur' : e.target.value === 'es' ? 'es' : 'en',
                )
              }
              aria-label="Select display language"
              className="rounded-lg bg-[#0c1018] border border-white/[0.12] px-2.5 py-1.5 text-xs text-white"
            >
              <option value="en">English</option>
              <option value="ur">Urdu (Roman)</option>
              <option value="es">Español</option>
            </select>
          </div>
        </div>

        {/* Account Linking & Sign Out */}
        <div className="flex flex-wrap gap-2.5 pt-3 border-t border-white/[0.08]">
          {isAnonymousOrGuest ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void linkGoogle()}
              className="be-gold-btn min-h-[44px] px-4 text-xs font-bold flex items-center gap-2"
            >
              <Link2 size={15} />
              <span>Link Guest Account to Google (Keep UID)</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#22c55e]/15 border border-[#22c55e]/30 text-[#34d399] text-xs font-semibold">
              <UserCheck size={15} />
              <span>Google Account Linked ({state.uid})</span>
            </div>
          )}
          <button
            type="button"
            onClick={() => void logout()}
            className="be-clay-btn min-h-[44px] px-4 bg-[#261116] border border-[#f87171]/35 text-[#fca5a5] text-xs font-semibold flex items-center gap-2"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Smartphone-Specific Preferences live in MOBILE -> PHONE SETTINGS */}
      <div className="be-glass rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#161d2b] border border-white/[0.1] flex items-center justify-center text-[#e5b85c] shrink-0">
            <Smartphone size={18} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white">
              Smartphone Themes, Alerts &amp; Privacy
            </div>
            <div className="text-xs text-[#94a3b8]">
              Manage phone themes, alert banners, reduced glass performance, SIM info, and blocked contacts inside MOBILE → PHONE SETTINGS.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openMobileApp('phone_settings')}
          className="be-gold-btn min-h-[40px] px-4 text-xs font-bold shrink-0"
        >
          Open Phone Settings
        </button>
      </div>

      {/* Admin-Only Server-Verified Economy Controls */}
      <AdminEconomyPanel game={game} />

      {/* Legacy CETY Read-Only Archive */}
      {state.legacyArchive?.hadLegacySave && (
        <div className="be-glass rounded-2xl p-5 space-y-2 border border-[#e5b85c]/30">
          <div className="text-xs font-bold uppercase tracking-wider text-[#e5b85c]">
            Legacy CETY Account Record (Read-Only Preservation)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-[#cbd5e1]">
            <div>Country: {state.legacyArchive.legacyCountryName || 'N/A'}</div>
            <div>Legacy Cash: {state.legacyArchive.legacyCash?.toLocaleString() ?? 'N/A'}</div>
            <div>Legacy Gems: {state.legacyArchive.legacyGems?.toLocaleString() ?? 'N/A'}</div>
            <div>Legacy Level: {state.legacyArchive.legacyLevel ?? 'N/A'}</div>
          </div>
          <div className="text-[11px] text-[#64748b]">
            Original Firebase UID and legacy documents remain safely preserved in `/players` and `/saves`.
          </div>
        </div>
      )}
    </div>
  );
};

/* ==================== R. WHAT'S NEW (DEDICATED RELEASE NOTES SCREEN) ==================== */
export const WhatsNewView: React.FC<ViewProps> = ({ game }) => {
  return (
    <div className="space-y-4">
      <div className="be-glass rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#e5b85c]/15 border border-[#e5b85c]/35 flex items-center justify-center text-[#e5b85c]">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
              Game Release Log
            </div>
            <h2 className="font-[Outfit,sans-serif] text-xl font-bold text-white">
              What&apos;s New in Business Empire — v{BE_ECONOMY_CONFIG.GAME_VERSION}
            </h2>
            <p className="text-xs text-[#94a3b8]">
              Verified economy changes, ledger upgrades, and mobile/desktop workspace improvements.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {WHATS_NEW_RELEASES.map((release, index) => (
          <div
            key={release.version}
            className={`be-glass rounded-2xl p-5 sm:p-6 space-y-3 ${
              index === 0 ? 'border-[#e5b85c]/40' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[11px] font-bold text-[#e5b85c] uppercase tracking-wider">
                  v{release.version}
                </span>
                <h3 className="font-[Outfit,sans-serif] text-lg font-bold text-white mt-1">
                  {release.title}
                </h3>
              </div>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-[#cbd5e1] list-disc pl-5">
              {release.notes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => game.navigateTo('empire', 'businesses')}
          className="be-gold-btn min-h-[44px] px-5 text-xs font-bold"
        >
          Explore 10 Business Sectors →
        </button>
      </div>
    </div>
  );
};

/* ==================== S. SUPPORT & REPORTS (ISSUE REPORTING + SUBMITTED LOGS + GAME GUIDE) ==================== */
export const SupportView: React.FC<ViewProps> = ({ game }) => {
  const { state, actions } = game;
  const [errCat, setErrCat] = useState<ErrorReportEntry['category']>('bug');
  const [errMsg, setErrMsg] = useState('');
  if (!state) return null;

  return (
    <div className="space-y-4">
      <div className="be-glass rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#e5b85c]/15 border border-[#e5b85c]/35 flex items-center justify-center text-[#e5b85c]">
            <HelpCircle size={22} />
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
              Operator Support Desk
            </div>
            <h2 className="font-[Outfit,sans-serif] text-xl font-bold text-white">
              Support &amp; Error Reports
            </h2>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-white flex items-center gap-1.5">
            <AlertTriangle size={14} className="text-[#e5b85c]" />
            <span>Submit an Issue Report</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr_auto] gap-2.5">
            <select
              value={errCat}
              onChange={(e) => setErrCat(e.target.value as ErrorReportEntry['category'])}
              className="min-h-[44px] rounded-xl bg-[#0c1018] border border-white/[0.1] px-3 text-xs text-white"
            >
              <option value="bug">Gameplay Bug</option>
              <option value="economy">Economy Balance</option>
              <option value="payment">Payment / Deed</option>
              <option value="ui">Mobile / Desktop UI</option>
              <option value="other">Other</option>
            </select>
            <input
              type="text"
              placeholder="Describe the bug, transaction issue, or layout problem..."
              value={errMsg}
              onChange={(e) => setErrMsg(e.target.value)}
              maxLength={300}
              className="min-h-[44px] rounded-xl bg-[#0c1018] border border-white/[0.1] px-3.5 text-xs text-white focus:outline-none focus:border-[#e5b85c]"
            />
            <button
              type="button"
              disabled={!errMsg.trim()}
              onClick={() => {
                void actions.submitErrorReport(errCat, errMsg, game.section);
                setErrMsg('');
              }}
              className="be-gold-btn min-h-[44px] px-5 text-xs font-bold disabled:opacity-45"
            >
              Submit Report
            </button>
          </div>
        </div>
      </div>

      {/* Economy Rules & Troubleshooting FAQ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="be-glass rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <BookOpen size={16} className="text-[#e5b85c]" />
            <span>Economy &amp; Checkout Reference</span>
          </div>
          <div className="space-y-2.5 text-xs text-[#cbd5e1]">
            <div className="be-clay-card rounded-2xl p-3.5">
              <div className="font-semibold text-white">1. Exchange &amp; Currencies</div>
              <p className="mt-1">
                Businesses earn Black Cash (or BE after a 24h wait cycle). Convert Black Cash to White Cash strictly at Exchange (100 BC = 25 WC, 2% tax, BC 500,000 daily UTC limit).
              </p>
            </div>
            <div className="be-clay-card rounded-2xl p-3.5">
              <div className="font-semibold text-white">2. Purchase Flow &amp; Deeds</div>
              <p className="mt-1">
                Every asset purchase runs through Agreement → Fingerprint Hold → Tap-to-Pay NFC. Approved deeds are archived permanently in Purchase History &amp; Documents.
              </p>
            </div>
            <div className="be-clay-card rounded-2xl p-3.5">
              <div className="font-semibold text-white">3. Simple Interest &amp; P2P</div>
              <p className="mt-1">
                Bank interest is simple interest on deposited principal only. P2P transfers support White Cash and Black Cash only and require an active SIM card.
              </p>
            </div>
          </div>
        </div>

        {/* Submitted Reports Log */}
        <div className="be-glass rounded-2xl p-5 space-y-3">
          <div className="text-sm font-semibold text-white">
            Your Submitted Reports ({state.errorReports.length})
          </div>
          {state.errorReports.length === 0 ? (
            <div className="text-xs text-[#64748b] py-8 text-center">
              No issue reports logged on this account.
            </div>
          ) : (
            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {state.errorReports.map((rep) => {
                const status = rep.status || 'open';
                const statusLabel =
                  status === 'resolved'
                    ? 'Resolved'
                    : status === 'reviewing'
                      ? 'Under Review'
                      : 'Open';
                const statusClass =
                  status === 'resolved'
                    ? 'bg-[#0b1f18] text-[#34d399] border-[#34d399]/35'
                    : status === 'reviewing'
                      ? 'bg-[#2a210d] text-[#e5b85c] border-[#e5b85c]/35'
                      : 'bg-[#161d2b] text-[#cbd5e1] border-white/[0.12]';

                return (
                  <div
                    key={rep.id}
                    className="be-clay-card rounded-2xl p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="uppercase tracking-wider font-bold text-[#e5b85c]">
                          {rep.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${statusClass}`}
                        >
                          {statusLabel}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#64748b]">
                        {new Date(rep.tsMs).toLocaleString()}
                      </span>
                    </div>
                    <div className="text-white">{rep.message}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
