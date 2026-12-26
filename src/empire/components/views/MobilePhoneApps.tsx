import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CheckCheck,
  CreditCard,
  Lock,
  MessageSquare,
  Music,
  Package,
  Palette,
  Radio,
  Search,
  Send,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users,
  Volume2,
} from 'lucide-react';
import {
  PREMIUM_THEMES,
  SIM_PACKAGES,
  type SimPackageDef,
  formatCompactCurrency,
  formatCurrency,
  formatDurationRemaining,
} from '../../config';
import type { ContactEntry, PlayerDirectoryEntry } from '../../types';
import type { EmpireGameController } from '../../useEmpireGame';

interface PhoneAppProps {
  game: EmpireGameController;
}

const READ_STORAGE_PREFIX = 'be_msg_read_map_';
const PREF_DELIVERY_STATUS_PREFIX = 'be_phone_delivery_status_';

function readThreadWatermarkMap(uid: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(`${READ_STORAGE_PREFIX}${uid}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeThreadWatermarkMap(uid: string, map: Record<string, number>) {
  try {
    localStorage.setItem(`${READ_STORAGE_PREFIX}${uid}`, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

/* ==================== B. SIM MARKETPLACE (BASIC & PREMIUM SIM LINES) ==================== */
export const SimMarketplaceApp: React.FC<PhoneAppProps> = ({ game }) => {
  const { state, summary, nowMs, actions, openMobileApp } = game;
  const [selectedBasicId, setSelectedBasicId] = useState<string>('sim_weekly_basic');
  const [selectedPremiumId, setSelectedPremiumId] = useState<string>('sim_weekly_premium');

  if (!state) return null;

  const basicPlans = SIM_PACKAGES.filter((p) => p.tier === 'basic');
  const premiumPlans = SIM_PACKAGES.filter((p) => p.tier === 'premium');
  const chosenBasic = basicPlans.find((p) => p.id === selectedBasicId) || basicPlans[0];
  const chosenPremium = premiumPlans.find((p) => p.id === selectedPremiumId) || premiumPlans[0];
  const simStatus = summary.simStatus;

  const renderSimLineCard = (
    tier: 'basic' | 'premium',
    title: string,
    tagline: string,
    plans: SimPackageDef[],
    selectedPlan: SimPackageDef,
    onSelectPlan: (id: string) => void,
  ) => {
    const isCurrentTier = simStatus.active && state.activeSim?.tier === tier;
    const isCurrentExactPlan = simStatus.active && state.activeSim?.packageId === selectedPlan.id;
    const willReplaceExisting = simStatus.active && state.activeSim?.packageId !== selectedPlan.id;

    return (
      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-4 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                  tier === 'premium'
                    ? 'bg-[#e5b85c]/15 border-[#e5b85c]/45 text-[#e5b85c]'
                    : 'bg-[#161d2b] border-[#60a5fa]/35 text-[#60a5fa]'
                }`}
              >
                <Radio size={18} />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-[#e5b85c]">
                  {tier === 'premium' ? 'Premium Carrier Line' : 'Basic Carrier Line'}
                </div>
                <h3 className="font-[Outfit,sans-serif] text-base font-bold text-white">
                  {title}
                </h3>
              </div>
            </div>
            {isCurrentTier && (
              <span className="text-[#34d399] text-[11px] font-semibold">
                Owned &amp; Active
              </span>
            )}
          </div>

          <p className="text-xs text-[#94a3b8]">{tagline}</p>

          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-[#cbd5e1]">Select Activation Plan</div>
            <div className="grid grid-cols-3 gap-1.5">
              {plans.map((plan) => {
                const selected = plan.id === selectedPlan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => onSelectPlan(plan.id)}
                    className={`min-h-[44px] px-2 py-1.5 rounded-xl border text-center transition ${
                      selected
                        ? 'be-glass-active text-white'
                        : 'bg-[#0b0f17] border-white/[0.08] text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    <div className="text-[11px] font-bold capitalize">{plan.duration}</div>
                    <div className="font-mono text-[10px] text-[#e5b85c]">
                      {formatCurrency(plan.price, plan.currency)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="be-clay-card rounded-xl p-3 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#94a3b8]">Validity</span>
              <span className="font-mono text-white">{selectedPlan.durationHours}h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#94a3b8]">Direct Messages</span>
              <span className="font-mono text-white">{selectedPlan.messageQuota} SMS</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#94a3b8]">EMPIRE PAY Transfers</span>
              <span className="font-mono text-[#34d399]">{selectedPlan.tradeQuota} P2P</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-white/[0.08]">
          {willReplaceExisting && (
            <div className="text-[10.5px] text-[#e5b85c] flex items-center gap-1.5">
              <ShieldAlert size={13} className="shrink-0" />
              <span>Activating replaces your current SIM plan immediately.</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <div className="font-mono text-sm font-bold text-white">
              {formatCurrency(selectedPlan.price, selectedPlan.currency)}
            </div>
            <button
              type="button"
              onClick={() =>
                actions.requestPurchase({
                  action: 'sim_buy',
                  itemId: selectedPlan.id,
                  itemName: selectedPlan.name,
                  itemCategory: `SIM Marketplace · ${tier.toUpperCase()}`,
                  itemDescription: selectedPlan.highlights,
                  currency: selectedPlan.currency,
                  amount: selectedPlan.price,
                  payload: { packageId: selectedPlan.id },
                })
              }
              className="be-gold-btn min-h-[42px] px-4 rounded-xl text-xs font-bold"
            >
              {isCurrentExactPlan
                ? 'Renew SIM'
                : willReplaceExisting
                  ? 'Replace Active SIM'
                  : 'Buy & Activate SIM'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Ownership & Activation Status Banner */}
      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
              SIM Ownership &amp; Activation
            </div>
            <h2 className="font-[Outfit,sans-serif] text-lg font-bold text-white mt-0.5">
              {simStatus.active && state.activeSim
                ? state.activeSim.name
                : 'No Active SIM Card'}
            </h2>
            <p className="text-xs text-[#94a3b8]">
              {simStatus.active && state.activeSim
                ? `${state.activeSim.tier.toUpperCase()} Line · Expires in ${formatDurationRemaining(
                    Math.max(0, state.activeSim.expiresAtMs - nowMs),
                  )} · Deed ${state.activeSim.ownershipDocId.slice(0, 14)}`
                : 'Purchase a Basic (WC) or Premium (BE) SIM line to unlock P2P cash transfers and direct messaging.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openMobileApp('sim_packages')}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#161d2b] border border-white/[0.1] text-xs font-semibold text-[#e2e8f0] inline-flex items-center gap-1.5 hover:border-[#e5b85c]/60"
          >
            <Package size={14} className="text-[#e5b85c]" />
            <span>Compare Packages</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* Basic vs Premium SIM Lines */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {renderSimLineCard(
          'basic',
          'Standard Civic SIM',
          'Purchased with White Cash (WC). Reliable carrier access for contacts messaging and EMPIRE PAY transfers.',
          basicPlans,
          chosenBasic,
          setSelectedBasicId,
        )}
        {renderSimLineCard(
          'premium',
          'Downfall Priority SIM',
          'Unlocked with BE Currency. High-throughput messaging & commercial P2P transfer quotas.',
          premiumPlans,
          chosenPremium,
          setSelectedPremiumId,
        )}
      </div>
    </div>
  );
};

/* ==================== C. SIM PACKAGES (DAILY, WEEKLY & MONTHLY PLANS) ==================== */
export const SimPackagesApp: React.FC<PhoneAppProps> = ({ game }) => {
  const { state, summary, nowMs, actions, openMobileApp } = game;
  const [durationFilter, setDurationFilter] = useState<'all' | 'daily' | 'weekly' | 'monthly'>(
    'all',
  );

  if (!state) return null;

  const simStatus = summary.simStatus;
  const activeSim = state.activeSim;
  const filtered = SIM_PACKAGES.filter((p) =>
    durationFilter === 'all' ? true : p.duration === durationFilter,
  );

  const msgPct =
    activeSim && activeSim.messagesTotal > 0
      ? Math.round((activeSim.messagesRemaining / activeSim.messagesTotal) * 100)
      : 0;
  const tradePct =
    activeSim && activeSim.tradesTotal > 0
      ? Math.round((activeSim.tradesRemaining / activeSim.tradesTotal) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* Active Quota & Expiry Telemetry */}
      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[10.5px] uppercase tracking-[0.16em] text-[#e5b85c] font-semibold">
              Active Package &amp; Quota
            </div>
            <div className="text-base font-bold text-white">
              {simStatus.active && activeSim ? activeSim.name : 'No Active Package'}
            </div>
          </div>
          {simStatus.active && activeSim ? (
            <div className="text-right">
              <div className="text-[10px] text-[#94a3b8]">Expires</div>
              <div className="font-mono text-xs font-semibold text-[#34d399]">
                {formatDurationRemaining(Math.max(0, activeSim.expiresAtMs - nowMs))} ·{' '}
                {new Date(activeSim.expiresAtMs).toLocaleDateString()}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openMobileApp('sim_marketplace')}
              className="min-h-[38px] px-3 rounded-lg bg-[#161d2b] border border-white/[0.1] text-xs text-[#e2e8f0]"
            >
              View SIM Marketplace
            </button>
          )}
        </div>

        {simStatus.active && activeSim && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/[0.08]">
            <div className="be-clay-card rounded-xl p-3 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#94a3b8]">Messages Quota</span>
                <span className="font-mono text-white">
                  {activeSim.messagesRemaining} / {activeSim.messagesTotal}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#090c12] overflow-hidden">
                <div
                  className="h-full bg-[#60a5fa] rounded-full"
                  style={{ width: `${Math.max(0, Math.min(100, msgPct))}%` }}
                />
              </div>
            </div>

            <div className="be-clay-card rounded-xl p-3 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#94a3b8]">EMPIRE PAY Transfers</span>
                <span className="font-mono text-[#34d399]">
                  {activeSim.tradesRemaining} / {activeSim.tradesTotal}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#090c12] overflow-hidden">
                <div
                  className="h-full bg-[#34d399] rounded-full"
                  style={{ width: `${Math.max(0, Math.min(100, tradePct))}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Duration Filter */}
      <div className="bg-[#0b0f17] border border-white/[0.08] rounded-xl p-1 grid grid-cols-4 gap-1">
        {(['all', 'daily', 'weekly', 'monthly'] as const).map((dur) => (
          <button
            key={dur}
            type="button"
            onClick={() => setDurationFilter(dur)}
            className={`min-h-[40px] rounded-lg text-xs font-bold capitalize transition ${
              durationFilter === dur
                ? 'be-gold-btn'
                : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {dur}
          </button>
        ))}
      </div>

      {/* Package Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((pkg) => {
          const isCurrent = simStatus.active && activeSim?.packageId === pkg.id;
          return (
            <div
              key={pkg.id}
              className={`be-glass rounded-2xl p-4 flex flex-col justify-between gap-3 ${
                isCurrent ? 'border-[#e5b85c]/55' : ''
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-wider font-bold text-[#e5b85c]">
                    {pkg.duration} · {pkg.tier}
                  </span>
                  <span className="font-mono text-[#94a3b8]">{pkg.durationHours}h duration</span>
                </div>
                <div className="text-sm font-bold text-white">{pkg.name}</div>
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="be-clay-card rounded-xl px-3 py-2">
                    <div className="text-[10px] text-[#94a3b8]">Messages</div>
                    <div className="font-mono font-bold text-white">{pkg.messageQuota} SMS</div>
                  </div>
                  <div className="be-clay-card rounded-xl px-3 py-2">
                    <div className="text-[10px] text-[#94a3b8]">Transfers</div>
                    <div className="font-mono font-bold text-[#34d399]">{pkg.tradeQuota} P2P</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-white/[0.08]">
                <span className="font-mono text-sm font-bold text-white">
                  {formatCurrency(pkg.price, pkg.currency)}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    actions.requestPurchase({
                      action: 'sim_buy',
                      itemId: pkg.id,
                      itemName: pkg.name,
                      itemCategory: `SIM Package · ${pkg.duration.toUpperCase()}`,
                      itemDescription: pkg.highlights,
                      currency: pkg.currency,
                      amount: pkg.price,
                      payload: { packageId: pkg.id },
                    })
                  }
                  className="be-gold-btn min-h-[40px] px-4 rounded-xl text-xs font-bold"
                >
                  {isCurrent ? 'Renew Plan' : simStatus.active ? 'Switch & Activate' : 'Activate'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== D. CONTACTS (SEARCH, PROFILE, CONVERSATIONS & PAY) ==================== */
export const ContactsApp: React.FC<PhoneAppProps> = ({ game }) => {
  const {
    state,
    actions,
    setP2pPrefillRecipient,
    setActiveChatPeerUid,
    openMobileApp,
  } = game;
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PlayerDirectoryEntry[]>([]);
  const [searching, setSearching] = useState(false);
  const [newContactUid, setNewContactUid] = useState('');
  const [newContactName, setNewContactName] = useState('');
  const [selectedContact, setSelectedContact] = useState<ContactEntry | null>(null);

  if (!state) return null;

  const handleSearchPlayers = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSearching(true);
    try {
      const { players } = await actions.searchPlayers(searchQuery);
      setSearchResults(players.filter((p) => p.uid !== state.uid));
    } finally {
      setSearching(false);
    }
  };

  const activeProfile = selectedContact
    ? state.contacts.find((c) => c.uid === selectedContact.uid) || null
    : null;

  return (
    <div className="space-y-4">
      {/* Contact Profile Inspector */}
      {activeProfile && (
        <div className="be-glass rounded-2xl p-4 sm:p-5 border-[#e5b85c]/45 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-[#161d2b] border border-[#e5b85c]/50 flex items-center justify-center font-bold text-sm text-[#e5b85c] shrink-0">
                {activeProfile.username.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">{activeProfile.username}</div>
                <div className="font-mono text-[10.5px] text-[#94a3b8] truncate">
                  UID: {activeProfile.uid}
                </div>
                <div className="text-[10px] text-[#64748b]">
                  Saved {new Date(activeProfile.addedAtMs).toLocaleDateString()} ·{' '}
                  {state.blockedUids.includes(activeProfile.uid) ? 'Blocked' : 'Active Contact'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedContact(null)}
              className="text-xs text-[#94a3b8] hover:text-white px-2 py-1"
            >
              Close
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                setActiveChatPeerUid(activeProfile.uid);
                openMobileApp('messages');
              }}
              className="be-gold-btn min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
            >
              <MessageSquare size={14} />
              <span>Open Conversation</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setP2pPrefillRecipient({
                  uid: activeProfile.uid,
                  username: activeProfile.username,
                  netWorthWhiteCash: 0,
                  businessCount: 0,
                });
                openMobileApp('empire_pay', 'send');
              }}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#34d399]/12 border border-[#34d399]/35 text-xs font-semibold text-[#34d399] inline-flex items-center gap-1.5"
            >
              <CreditCard size={14} />
              <span>Send Money</span>
            </button>
            <button
              type="button"
              onClick={() => actions.toggleBlockContact(activeProfile.uid)}
              className="min-h-[40px] px-3 rounded-xl bg-[#161d2b] border border-white/10 text-xs font-semibold text-[#e5b85c]"
            >
              {state.blockedUids.includes(activeProfile.uid) ? 'Unblock' : 'Block'}
            </button>
            <button
              type="button"
              onClick={() => {
                actions.removeContact(activeProfile.uid);
                setSelectedContact(null);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-[#241318] border border-[#f87171]/35 text-xs font-semibold text-[#f87171] inline-flex items-center gap-1"
            >
              <Trash2 size={13} />
              <span>Remove</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Search & Add Contact */}
        <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="text-sm font-semibold text-white flex items-center gap-2">
            <Search size={16} className="text-[#e5b85c]" />
            <span>Search Players</span>
          </div>

          <form onSubmit={(e) => void handleSearchPlayers(e)} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Username or UID..."
              className="flex-1 min-h-[44px] rounded-xl bg-[#090c12] border border-white/[0.12] px-3 text-xs text-white focus:outline-none focus:border-[#e5b85c]"
            />
            <button
              type="submit"
              disabled={searching}
              className="be-gold-btn min-h-[44px] px-4 rounded-xl text-xs font-bold disabled:opacity-50"
            >
              {searching ? 'Searching…' : 'Search'}
            </button>
          </form>

          {searchResults.length > 0 && (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {searchResults.map((p) => (
                <div
                  key={p.uid}
                  className="be-clay-card rounded-xl p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">{p.username}</div>
                    <div className="font-mono text-[10px] text-[#64748b] truncate">
                      {p.uid} · {formatCompactCurrency(p.netWorthWhiteCash, 'whiteCash')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => actions.addContact(p.uid, p.username)}
                    className="be-gold-btn min-h-[36px] px-3 rounded-lg text-xs font-bold shrink-0"
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-white/[0.08] space-y-2">
            <div className="text-xs font-semibold text-[#94a3b8]">Add Contact by UID</div>
            <input
              type="text"
              value={newContactName}
              onChange={(e) => setNewContactName(e.target.value)}
              placeholder="Contact display name"
              className="w-full min-h-[42px] rounded-xl bg-[#090c12] border border-white/[0.12] px-3 text-xs text-white focus:outline-none focus:border-[#e5b85c]"
            />
            <input
              type="text"
              value={newContactUid}
              onChange={(e) => setNewContactUid(e.target.value)}
              placeholder="Player Firebase UID"
              className="w-full min-h-[42px] rounded-xl bg-[#090c12] border border-white/[0.12] px-3 text-xs text-white font-mono focus:outline-none focus:border-[#e5b85c]"
            />
            <button
              type="button"
              disabled={!newContactUid.trim()}
              onClick={() => {
                actions.addContact(newContactUid.trim(), newContactName.trim() || 'Partner');
                setNewContactUid('');
                setNewContactName('');
              }}
              className="be-gold-btn w-full min-h-[42px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-45"
            >
              <UserPlus size={14} />
              <span>Save Contact</span>
            </button>
          </div>
        </div>

        {/* Saved Contacts */}
        <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Users size={16} className="text-[#60a5fa]" />
              <span>Saved Contacts ({state.contacts.length})</span>
            </div>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto">
            {state.contacts.length === 0 ? (
              <div className="text-xs text-[#64748b] text-center py-8">
                No contacts saved yet. Search players or enter a UID to add one.
              </div>
            ) : (
              state.contacts.map((c) => {
                const blocked = state.blockedUids.includes(c.uid);
                return (
                  <div
                    key={c.uid}
                    className="be-clay-card rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedContact(c)}
                      className="min-w-0 text-left flex-1"
                    >
                      <div className="font-semibold text-white truncate flex items-center gap-1.5">
                        <span>{c.username}</span>
                        {blocked && (
                          <span className="text-[10px] text-[#f87171] font-normal">(Blocked)</span>
                        )}
                      </div>
                      <div className="font-mono text-[10px] text-[#64748b] truncate">{c.uid}</div>
                    </button>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedContact(c)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#161d2b] border border-white/[0.1] text-[#e2e8f0]"
                      >
                        Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveChatPeerUid(c.uid);
                          openMobileApp('messages');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-[#e5b85c]/15 border border-[#e5b85c]/35 text-[#e5b85c] font-medium"
                      >
                        Chat
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ==================== E. MESSAGES (INDIVIDUAL CONVERSATIONS & UNREAD INDICATORS) ==================== */
export const MessagesApp: React.FC<PhoneAppProps> = ({ game }) => {
  const {
    state,
    summary,
    activeChatPeerUid,
    setActiveChatPeerUid,
    actions,
    openMobileApp,
  } = game;
  const [newPeerInput, setNewPeerInput] = useState('');
  const [msgDraft, setMsgDraft] = useState('');
  const [readMap, setReadMap] = useState<Record<string, number>>(() =>
    state ? readThreadWatermarkMap(state.uid) : {},
  );

  useEffect(() => {
    if (!state) return;
    setReadMap(readThreadWatermarkMap(state.uid));
  }, [state?.uid]);

  const threads = useMemo(() => {
    if (!state) return [];
    const byPeer = new Map<
      string,
      {
        peerUid: string;
        peerName: string;
        lastText: string;
        lastTsMs: number;
        unreadCount: number;
      }
    >();

    for (const m of state.messages) {
      const peerUid = m.fromUid === state.uid ? m.toUid : m.fromUid;
      if (!peerUid || state.blockedUids.includes(peerUid)) continue;
      const contactMatch = state.contacts.find((c) => c.uid === peerUid);
      const fallbackName =
        m.fromUid === peerUid ? m.fromName : `Operator ${peerUid.slice(0, 8)}`;
      const peerName = contactMatch?.username || fallbackName;
      const readTs = readMap[peerUid] || 0;
      const isUnread = m.fromUid !== state.uid && m.tsMs > readTs;

      const existing = byPeer.get(peerUid);
      if (!existing) {
        byPeer.set(peerUid, {
          peerUid,
          peerName,
          lastText: m.text,
          lastTsMs: m.tsMs,
          unreadCount: isUnread ? 1 : 0,
        });
      } else {
        if (m.tsMs > existing.lastTsMs) {
          existing.lastText = m.text;
          existing.lastTsMs = m.tsMs;
        }
        if (isUnread) existing.unreadCount += 1;
      }
    }

    if (activeChatPeerUid && !byPeer.has(activeChatPeerUid)) {
      const contactMatch = state.contacts.find((c) => c.uid === activeChatPeerUid);
      byPeer.set(activeChatPeerUid, {
        peerUid: activeChatPeerUid,
        peerName: contactMatch?.username || `Operator ${activeChatPeerUid.slice(0, 8)}`,
        lastText: 'New conversation',
        lastTsMs: Date.now(),
        unreadCount: 0,
      });
    }

    return Array.from(byPeer.values()).sort((a, b) => b.lastTsMs - a.lastTsMs);
  }, [state, readMap, activeChatPeerUid]);

  const activeThreadMessages = useMemo(() => {
    if (!state || !activeChatPeerUid) return [];
    return state.messages
      .filter(
        (m) =>
          (m.fromUid === state.uid && m.toUid === activeChatPeerUid) ||
          (m.fromUid === activeChatPeerUid && m.toUid === state.uid),
      )
      .slice()
      .sort((a, b) => a.tsMs - b.tsMs);
  }, [state, activeChatPeerUid]);

  useEffect(() => {
    if (!state || !activeChatPeerUid) return;
    const latestTs = activeThreadMessages.reduce(
      (max, m) => Math.max(max, m.tsMs),
      Date.now(),
    );
    setReadMap((prev) => {
      if ((prev[activeChatPeerUid] || 0) >= latestTs) return prev;
      const next = { ...prev, [activeChatPeerUid]: latestTs };
      writeThreadWatermarkMap(state.uid, next);
      return next;
    });
  }, [state?.uid, activeChatPeerUid, activeThreadMessages]);

  if (!state) return null;

  const selectedThread = threads.find((t) => t.peerUid === activeChatPeerUid);
  const showDeliveryReceipts =
    localStorage.getItem(`${PREF_DELIVERY_STATUS_PREFIX}${state.uid}`) !== 'off';

  return (
    <div className="space-y-3">
      {/* SIM Messaging Quota Header */}
      <div className="be-glass rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <MessageSquare size={15} className="text-[#e5b85c]" />
          <span className="font-semibold text-white">
            {summary.simStatus.active
              ? `${state.activeSim?.messagesRemaining} SMS left`
              : 'No active SIM package'}
          </span>
        </div>
        {!summary.simStatus.active && (
          <button
            type="button"
            onClick={() => openMobileApp('sim_packages')}
            className="be-gold-btn min-h-[34px] px-3 rounded-lg text-[11px] font-bold"
          >
            Activate SIM
          </button>
        )}
      </div>

      {/* Conversation List OR Active Chat Thread */}
      {!activeChatPeerUid ? (
        <div className="be-glass rounded-2xl p-4 space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPeerInput.trim()) return;
              setActiveChatPeerUid(newPeerInput.trim());
              setNewPeerInput('');
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={newPeerInput}
              onChange={(e) => setNewPeerInput(e.target.value)}
              placeholder="Start chat with Player UID..."
              className="flex-1 min-h-[42px] rounded-xl bg-[#090c12] border border-white/[0.12] px-3 text-xs text-white font-mono focus:outline-none focus:border-[#e5b85c]"
            />
            <button
              type="submit"
              disabled={!newPeerInput.trim()}
              className="be-gold-btn min-h-[42px] px-4 rounded-xl text-xs font-bold disabled:opacity-45"
            >
              Chat
            </button>
          </form>

          {threads.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <div className="text-xs text-[#94a3b8]">
                No conversations yet. Pick a saved contact or enter a Player UID above.
              </div>
              <button
                type="button"
                onClick={() => openMobileApp('contacts')}
                className="min-h-[38px] px-4 rounded-xl bg-[#161d2b] border border-white/[0.1] text-xs font-semibold text-white"
              >
                Open Contacts
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {threads.map((t) => (
                <button
                  key={t.peerUid}
                  type="button"
                  onClick={() => setActiveChatPeerUid(t.peerUid)}
                  className="w-full py-3 px-2 flex items-center justify-between gap-3 text-left hover:bg-white/[0.04] rounded-xl transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#161d2b] border border-white/[0.1] flex items-center justify-center text-xs font-bold text-[#e5b85c] shrink-0">
                      {t.peerName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white truncate">
                          {t.peerName}
                        </span>
                        {t.unreadCount > 0 && (
                          <span className="min-w-[16px] h-[16px] px-1 rounded-full bg-[#e5b85c] text-[#090c12] text-[10px] font-bold inline-flex items-center justify-center">
                            {t.unreadCount}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#94a3b8] truncate">{t.lastText}</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-[#64748b] shrink-0">
                    {new Date(t.lastTsMs).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="be-glass rounded-2xl p-4 flex flex-col gap-3 min-h-[380px]">
          {/* Active Conversation Header */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
            <button
              type="button"
              onClick={() => setActiveChatPeerUid('')}
              className="min-h-[38px] px-2.5 rounded-lg bg-[#161d2b] text-xs font-semibold text-[#cbd5e1] inline-flex items-center gap-1"
            >
              <ArrowLeft size={14} />
              <span>Conversations</span>
            </button>
            <div className="min-w-0 text-right">
              <div className="text-xs font-bold text-white truncate">
                {selectedThread?.peerName || activeChatPeerUid}
              </div>
              <div className="font-mono text-[10px] text-[#64748b] truncate">
                {activeChatPeerUid}
              </div>
            </div>
          </div>

          {/* Chat Bubbles */}
          <div className="flex-1 max-h-[300px] overflow-y-auto space-y-2 rounded-xl bg-[#090c12]/80 border border-white/[0.08] p-3">
            {activeThreadMessages.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#64748b]">
                Start of conversation with {selectedThread?.peerName || activeChatPeerUid}.
              </div>
            ) : (
              activeThreadMessages.map((m) => {
                const mine = m.fromUid === state.uid;
                return (
                  <div
                    key={m.id}
                    className={`rounded-2xl px-3 py-2 text-xs ${
                      mine
                        ? 'bg-[#e5b85c]/16 border border-[#e5b85c]/35 ml-8 text-white'
                        : 'bg-[#161d2b] border border-white/[0.08] mr-8 text-[#e2e8f0]'
                    }`}
                  >
                    <div className="break-words">{m.text}</div>
                    <div className="flex items-center justify-end gap-1.5 text-[10px] text-[#94a3b8] mt-1">
                      <span>
                        {new Date(m.tsMs).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {mine && showDeliveryReceipts && (
                        <span className="inline-flex items-center gap-0.5 text-[#34d399]">
                          <CheckCheck size={11} />
                          <span>Delivered</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Composer */}
          <div className="flex gap-2">
            <input
              type="text"
              value={msgDraft}
              onChange={(e) => setMsgDraft(e.target.value)}
              placeholder={
                summary.simStatus.canMessage
                  ? 'Write message…'
                  : 'Activate a SIM plan to send messages'
              }
              className="flex-1 min-h-[44px] rounded-xl bg-[#090c12] border border-white/[0.12] px-3 text-xs text-white focus:outline-none focus:border-[#e5b85c]"
            />
            <button
              type="button"
              disabled={!summary.simStatus.canMessage || !msgDraft.trim()}
              onClick={async () => {
                const ok = await actions.sendDirectMessage(activeChatPeerUid, msgDraft);
                if (ok) setMsgDraft('');
              }}
              className="be-gold-btn min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-45"
            >
              <Send size={14} />
              <span>Send</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ==================== F. PHONE SETTINGS (NOTIFICATIONS, MESSAGES, SIM, THEMES & PRIVACY) ==================== */
export const PhoneSettingsApp: React.FC<PhoneAppProps> = ({ game }) => {
  const { state, summary, nowMs, actions, openMobileApp } = game;
  const [blockUidInput, setBlockUidInput] = useState('');
  const [deliveryReceiptsOn, setDeliveryReceiptsOn] = useState(() =>
    state
      ? localStorage.getItem(`${PREF_DELIVERY_STATUS_PREFIX}${state.uid}`) !== 'off'
      : true,
  );

  if (!state) return null;

  const notifsOn = state.notificationsEnabled ?? true;
  const musicOn = state.musicEnabled ?? false;

  const toggleDeliveryReceipts = () => {
    const next = !deliveryReceiptsOn;
    setDeliveryReceiptsOn(next);
    try {
      localStorage.setItem(`${PREF_DELIVERY_STATUS_PREFIX}${state.uid}`, next ? 'on' : 'off');
    } catch {
      // ignore storage error
    }
  };

  return (
    <div className="space-y-4">
      {/* SIM Information */}
      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Radio size={16} className="text-[#e5b85c]" />
            <span>SIM Card &amp; Line Information</span>
          </div>
          <button
            type="button"
            onClick={() => openMobileApp('sim_packages')}
            className="text-xs text-[#e5b85c] hover:underline"
          >
            Manage Plan →
          </button>
        </div>

        <div className="be-clay-card rounded-xl p-3.5 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-[#94a3b8]">Active SIM</span>
            <span className="font-semibold text-white">
              {summary.simStatus.active && state.activeSim ? state.activeSim.name : 'No Active SIM'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#94a3b8]">Line Tier</span>
            <span className="font-mono uppercase text-[#e5b85c]">
              {summary.simStatus.active && state.activeSim ? state.activeSim.tier : '—'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#94a3b8]">Time Remaining</span>
            <span className="font-mono text-[#34d399]">
              {summary.simStatus.active && state.activeSim
                ? formatDurationRemaining(Math.max(0, state.activeSim.expiresAtMs - nowMs))
                : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      {/* Phone Notification & Message Preferences */}
      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Bell size={16} className="text-[#e5b85c]" />
          <span>Notification &amp; Message Preferences</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={actions.toggleNotificationsPref}
            className="be-clay-card rounded-xl p-3.5 text-left flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-semibold text-white">Phone Alert Banners</div>
              <div className="text-[11px] text-[#94a3b8]">
                {notifsOn ? 'Toast & alert banners active' : 'Quiet mode'}
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#e5b85c]">
              {notifsOn ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleDeliveryReceipts}
            className="be-clay-card rounded-xl p-3.5 text-left flex items-center justify-between gap-2"
          >
            <div>
              <div className="text-xs font-semibold text-white">Delivery Status Badges</div>
              <div className="text-[11px] text-[#94a3b8]">
                Show sent &amp; synced checkmarks in chats
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#e5b85c]">
              {deliveryReceiptsOn ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={actions.toggleSound}
            className="be-clay-card rounded-xl p-3.5 text-left flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <Volume2 size={14} className="text-[#e5b85c]" />
              <div>
                <div className="text-xs font-semibold text-white">NFC &amp; Phone Sounds</div>
                <div className="text-[11px] text-[#94a3b8]">Tap-to-Pay &amp; alert audio</div>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#e5b85c]">
              {state.soundEnabled ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={actions.toggleMusic}
            className="be-clay-card rounded-xl p-3.5 text-left flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <Music size={14} className="text-[#60a5fa]" />
              <div>
                <div className="text-xs font-semibold text-white">Ambient Audio</div>
                <div className="text-[11px] text-[#94a3b8]">Background soundtrack</div>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-[#e5b85c]">
              {musicOn ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>
      </div>

      {/* Phone Interface & Wallpaper Themes */}
      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Palette size={16} className="text-[#60a5fa]" />
            <span>Phone Interface &amp; Themes</span>
          </div>
          <button
            type="button"
            onClick={actions.toggleReducedGlass}
            className="min-h-[34px] px-3 rounded-lg bg-[#161d2b] border border-white/[0.1] text-[11px] font-semibold text-[#e2e8f0]"
          >
            Reduced Glass: {state.reducedGlassMode ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {PREMIUM_THEMES.map((thm) => {
            const owned = state.ownedThemes.includes(thm.id);
            const equipped = state.activeThemeId === thm.id;
            return (
              <div key={thm.id} className="be-clay-card rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className="w-5 h-5 rounded-full border border-white/30"
                    style={{ backgroundColor: thm.accent }}
                  />
                  <span className="font-mono text-xs font-semibold text-[#e5b85c]">
                    {owned ? (equipped ? 'Active' : 'Owned') : formatCurrency(thm.beCost, 'be')}
                  </span>
                </div>
                <div className="text-xs font-semibold text-white">{thm.name}</div>
                <button
                  type="button"
                  disabled={equipped}
                  onClick={() => {
                    if (owned) {
                      void actions.equipOwnedTheme(thm.id, thm.name);
                    } else {
                      actions.requestPurchase({
                        action: 'theme_buy',
                        itemId: thm.id,
                        itemName: `${thm.name} Theme`,
                        itemCategory: 'Phone Interface Theme',
                        itemDescription: thm.previewNote,
                        currency: 'be',
                        amount: thm.beCost,
                        payload: { themeId: thm.id },
                      });
                    }
                  }}
                  className={`w-full min-h-[38px] rounded-lg text-xs font-bold disabled:opacity-50 ${
                    equipped || !owned
                      ? 'be-gold-btn'
                      : 'bg-[#161d2b] border border-white/[0.1] text-white'
                  }`}
                >
                  {equipped ? 'Equipped' : owned ? 'Equip' : 'Unlock with BE'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Privacy Controls */}
      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Lock size={16} className="text-[#f87171]" />
          <span>Privacy &amp; Blocked Contacts ({state.blockedUids.length})</span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const uid = blockUidInput.trim();
            if (!uid || uid === state.uid || state.blockedUids.includes(uid)) return;
            actions.toggleBlockContact(uid);
            setBlockUidInput('');
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={blockUidInput}
            onChange={(e) => setBlockUidInput(e.target.value)}
            placeholder="Block player by UID..."
            className="flex-1 min-h-[40px] rounded-xl bg-[#090c12] border border-white/[0.12] px-3 text-xs text-white font-mono focus:outline-none focus:border-[#e5b85c]"
          />
          <button
            type="submit"
            disabled={!blockUidInput.trim()}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#241318] border border-[#f87171]/35 text-xs font-semibold text-[#f87171] disabled:opacity-45"
          >
            Block UID
          </button>
        </form>

        {state.blockedUids.length === 0 ? (
          <div className="text-xs text-[#64748b]">No blocked players.</div>
        ) : (
          <div className="space-y-1.5">
            {state.blockedUids.map((uid) => {
              const contact = state.contacts.find((c) => c.uid === uid);
              return (
                <div
                  key={uid}
                  className="be-clay-card rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-white truncate">
                      {contact?.username || 'Blocked Player'}
                    </div>
                    <div className="font-mono text-[10px] text-[#64748b] truncate">{uid}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => actions.toggleBlockContact(uid)}
                    className="px-2.5 py-1 rounded-lg bg-[#161d2b] text-[#e5b85c] font-semibold shrink-0"
                  >
                    Unblock
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
