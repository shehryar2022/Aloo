import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  Copy,
  CreditCard,
  History,
  Landmark,
  Radio,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { formatCompactCurrency, formatCurrency, formatDurationRemaining } from '../../config';
import type { EmpirePayTab, PlayerDirectoryEntry } from '../../types';
import type { EmpireGameController } from '../../useEmpireGame';
import { ExchangeShopView, WalletView } from './EmpireViews';
import { BankView } from './SocialViews';

interface EmpirePayViewProps {
  game: EmpireGameController;
  compact?: boolean;
}

const SUB_TABS: Array<{ id: EmpirePayTab; label: string; icon: React.ReactNode }> = [
  { id: 'wallet', label: 'Wallet', icon: <Wallet size={14} /> },
  { id: 'send', label: 'Send Money', icon: <Send size={14} /> },
  { id: 'receive', label: 'Receive', icon: <ArrowDownLeft size={14} /> },
  { id: 'exchange', label: 'Exchange', icon: <ArrowRightLeft size={14} /> },
  { id: 'bank', label: 'Personal Bank', icon: <Landmark size={14} /> },
  { id: 'transactions', label: 'Transactions', icon: <History size={14} /> },
];

type LedgerFilter = 'all' | 'in' | 'out' | 'p2p' | 'exchange' | 'bank';

export const EmpirePayView: React.FC<EmpirePayViewProps> = ({ game, compact }) => {
  const {
    state,
    summary,
    empirePayTab,
    setEmpirePayTab,
    p2pPrefillRecipient,
    setP2pPrefillRecipient,
    openMobileApp,
    notify,
    actions,
    actionBusy,
  } = game;

  // Send Money state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PlayerDirectoryEntry[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<PlayerDirectoryEntry | null>(null);
  const [manualUid, setManualUid] = useState('');
  const [currency, setCurrency] = useState<'whiteCash' | 'blackCash'>('whiteCash');
  const [amountInput, setAmountInput] = useState('500');
  const [step, setStep] = useState<'form' | 'confirm' | 'receipt'>('form');
  const [receiptResult, setReceiptResult] = useState<{
    ok: boolean;
    error?: string;
    txId?: string;
    tsMs?: number;
    recipientLabel: string;
    recipientUid: string;
    currency: 'whiteCash' | 'blackCash';
    amount: number;
  } | null>(null);

  // Transactions filter
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>('all');

  useEffect(() => {
    if (p2pPrefillRecipient) {
      setSelectedRecipient(p2pPrefillRecipient);
      setManualUid(p2pPrefillRecipient.uid);
      setStep('form');
      setReceiptResult(null);
      setP2pPrefillRecipient(null);
    }
  }, [p2pPrefillRecipient, setP2pPrefillRecipient]);

  const incomingTransfers = useMemo(
    () => (state ? state.transactions.filter((t) => t.kind === 'p2p_receive') : []),
    [state],
  );

  const filteredTransactions = useMemo(() => {
    if (!state) return [];
    return state.transactions.filter((tx) => {
      if (ledgerFilter === 'in') return tx.amount > 0;
      if (ledgerFilter === 'out') return tx.amount < 0;
      if (ledgerFilter === 'p2p') return tx.kind === 'p2p_send' || tx.kind === 'p2p_receive';
      if (ledgerFilter === 'exchange') return tx.kind === 'convert';
      if (ledgerFilter === 'bank') {
        return tx.kind === 'bank_deposit' || tx.kind === 'bank_withdraw' || tx.kind === 'bank_interest';
      }
      return true;
    });
  }, [state, ledgerFilter]);

  if (!state) return null;

  const amountVal = Math.max(0, Math.floor(Number(amountInput) || 0));
  const availableForCurrency = currency === 'whiteCash' ? state.whiteCash : state.blackCash;
  const activeRecipientUid = (selectedRecipient?.uid || manualUid).trim();
  const activeRecipientLabel =
    selectedRecipient?.username ||
    state.contacts.find((c) => c.uid === activeRecipientUid)?.username ||
    (activeRecipientUid ? `Operator ${activeRecipientUid.slice(0, 8)}` : '');
  const transferFee = 0;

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

  const handleCopyUid = () => {
    try {
      void navigator.clipboard.writeText(state.uid);
      notify('EMPIRE PAY Wallet ID copied.', 'success');
    } catch {
      notify('Clipboard unavailable on this browser.', 'info');
    }
  };

  const handleConfirmSend = async () => {
    if (!activeRecipientUid || amountVal < 1) return;
    const res = await actions.sendP2pTransfer(activeRecipientUid, currency, amountVal);
    setReceiptResult({
      ok: res.ok,
      error: res.error,
      txId: res.txId,
      tsMs: res.tsMs || Date.now(),
      recipientLabel: activeRecipientLabel || activeRecipientUid,
      recipientUid: activeRecipientUid,
      currency,
      amount: amountVal,
    });
    setStep('receipt');
  };

  return (
    <div className="space-y-4">
      {/* EMPIRE PAY Branded Digital Wallet Header */}
      <div className="be-glass rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#e5b85c] to-[#c99530] text-[#090c12] flex items-center justify-center shadow-lg shrink-0">
              <CreditCard size={20} />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-[#e5b85c] font-bold">
                Your Money · Your Empire
              </div>
              <h2 className="font-[Outfit,sans-serif] text-xl font-bold text-white leading-tight">
                EMPIRE PAY
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="be-clay-card rounded-lg px-3 py-1.5">
              <span className="text-[#94a3b8]">BC </span>
              <strong className="font-mono tabular-nums text-white">
                {formatCompactCurrency(state.blackCash, 'blackCash').replace(/^BC\s*/, '')}
              </strong>
            </div>
            <div className="be-clay-card rounded-lg px-3 py-1.5">
              <span className="text-[#94a3b8]">WC </span>
              <strong className="font-mono tabular-nums text-[#34d399]">
                {formatCompactCurrency(state.whiteCash, 'whiteCash').replace(/^WC\s*/, '')}
              </strong>
            </div>
            <div className="be-clay-card rounded-lg px-3 py-1.5">
              <span className="text-[#94a3b8]">BE </span>
              <strong className="font-mono tabular-nums text-[#e5b85c]">
                {formatCurrency(state.be, 'be').replace(/^BE\s*/, '')}
              </strong>
            </div>
          </div>
        </div>

        {/* Sub-Navigation */}
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1 p-1 rounded-xl bg-[#0b0f17] border border-white/[0.08]">
          {SUB_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setEmpirePayTab(t.id);
                if (t.id === 'send' && step === 'receipt') {
                  setStep('form');
                }
              }}
              className={`min-h-[42px] px-2 sm:px-3.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
                empirePayTab === t.id
                  ? 'be-gold-btn'
                  : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              {t.icon}
              <span className="truncate">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 1. WALLET */}
      {empirePayTab === 'wallet' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => setEmpirePayTab('send')}
              className="be-clay-card rounded-xl p-3.5 text-left hover:border-[#e5b85c]/50 transition flex items-center gap-2.5 min-h-[56px]"
            >
              <Send size={17} className="text-[#e5b85c] shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Send Money</div>
                <div className="text-[10px] text-[#94a3b8]">BC or WC transfer</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setEmpirePayTab('receive')}
              className="be-clay-card rounded-xl p-3.5 text-left hover:border-[#34d399]/50 transition flex items-center gap-2.5 min-h-[56px]"
            >
              <ArrowDownLeft size={17} className="text-[#34d399] shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Receive Money</div>
                <div className="text-[10px] text-[#94a3b8]">Copy Wallet ID</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setEmpirePayTab('exchange')}
              className="be-clay-card rounded-xl p-3.5 text-left hover:border-[#60a5fa]/50 transition flex items-center gap-2.5 min-h-[56px]"
            >
              <ArrowRightLeft size={17} className="text-[#60a5fa] shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Exchange</div>
                <div className="text-[10px] text-[#94a3b8]">100 BC = 25 WC</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setEmpirePayTab('bank')}
              className="be-clay-card rounded-xl p-3.5 text-left hover:border-[#e5b85c]/50 transition flex items-center gap-2.5 min-h-[56px]"
            >
              <Landmark size={17} className="text-[#e5b85c] shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Personal Bank</div>
                <div className="text-[10px] text-[#94a3b8]">Simple WC interest</div>
              </div>
            </button>
          </div>

          <WalletView game={game} compact={compact} />
        </div>
      )}

      {/* 2. SEND MONEY (Search -> Identity Confirm -> Amount -> Confirm Screen -> Receipt) */}
      {empirePayTab === 'send' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-4 items-start">
          {/* Left: Player Search & Saved Contacts */}
          <div className="be-glass rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Search size={16} className="text-[#e5b85c]" />
                <span>Find Player Recipient</span>
              </div>
              <span className="text-[11px] font-mono text-[#94a3b8]">
                {summary.simStatus.active
                  ? `${state.activeSim?.tradesRemaining} transfers left`
                  : 'SIM Required'}
              </span>
            </div>

            {!summary.simStatus.active && (
              <div className="rounded-xl bg-[#e5b85c]/10 border border-[#e5b85c]/35 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="text-[#f3d184]">
                  An active Telecom SIM plan is required to send P2P cash transfers.
                </div>
                <button
                  type="button"
                  onClick={() => openMobileApp('sim_packages')}
                  className="be-gold-btn min-h-[36px] px-3 text-xs font-bold inline-flex items-center gap-1"
                >
                  <span>Activate SIM</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            )}

            <form onSubmit={(e) => void handleSearchPlayers(e)} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search username or UID..."
                aria-label="Search player by username or UID"
                className="flex-1 min-h-[44px] rounded-xl bg-[#090c12] border border-white/[0.12] px-3.5 text-xs text-white focus:outline-none focus:border-[#e5b85c]"
              />
              <button
                type="submit"
                disabled={searching}
                className="be-gold-btn min-h-[44px] px-4 text-xs font-bold disabled:opacity-50"
              >
                {searching ? 'Searching…' : 'Search'}
              </button>
            </form>

            {searchResults.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-[#94a3b8] font-semibold">
                  Verified Directory Results
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {searchResults.map((p) => {
                    const selected = activeRecipientUid === p.uid;
                    return (
                      <button
                        key={p.uid}
                        type="button"
                        onClick={() => {
                          setSelectedRecipient(p);
                          setManualUid(p.uid);
                          setStep('form');
                          setReceiptResult(null);
                        }}
                        className={`w-full text-left rounded-xl p-3 flex items-center justify-between gap-2 transition ${
                          selected ? 'be-glass be-glass-active' : 'be-clay-card hover:border-[#e5b85c]/45'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{p.username}</div>
                          <div className="text-[10px] font-mono text-[#94a3b8] truncate">
                            UID: {p.uid}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-[11px] font-mono text-[#34d399]">
                            {formatCompactCurrency(p.netWorthWhiteCash, 'whiteCash')}
                          </div>
                          <div className="text-[10px] text-[#94a3b8]">
                            {p.businessCount} businesses
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Saved Contacts Quick Pick */}
            <div className="space-y-2 pt-2 border-t border-white/[0.08]">
              <div className="text-[11px] uppercase tracking-wider text-[#94a3b8] font-semibold">
                Saved Contacts ({state.contacts.length})
              </div>
              {state.contacts.length === 0 ? (
                <div className="text-xs text-[#64748b] py-2">
                  No contacts saved yet. Search a player above or enter their Firebase UID manually.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {state.contacts.map((c) => {
                    const selected = activeRecipientUid === c.uid;
                    return (
                      <button
                        key={c.uid}
                        type="button"
                        onClick={() => {
                          setSelectedRecipient({
                            uid: c.uid,
                            username: c.username,
                            netWorthWhiteCash: 0,
                            businessCount: 0,
                          });
                          setManualUid(c.uid);
                          setStep('form');
                          setReceiptResult(null);
                        }}
                        className={`w-full text-left rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs transition ${
                          selected ? 'be-glass be-glass-active' : 'be-clay-card hover:border-[#e5b85c]/45'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">{c.username}</div>
                          <div className="font-mono text-[10px] text-[#64748b] truncate">{c.uid}</div>
                        </div>
                        <span className="text-[11px] font-semibold text-[#e5b85c] shrink-0">
                          Select
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Transfer Entry / Confirmation / Receipt */}
          <div className="be-glass rounded-2xl p-5 sm:p-6 space-y-4">
            {step === 'form' && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[Outfit,sans-serif] text-lg font-bold text-white">
                    Send Cash Transfer
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#34d399] font-semibold">
                    <ShieldCheck size={14} />
                    <span>Zero Fee</span>
                  </span>
                </div>

                {/* Recipient Identity Confirmation Box */}
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-[#e2e8f0]">
                    Recipient Player UID
                  </label>
                  <input
                    type="text"
                    value={manualUid}
                    onChange={(e) => {
                      const val = e.target.value;
                      setManualUid(val);
                      if (selectedRecipient && selectedRecipient.uid !== val.trim()) {
                        setSelectedRecipient(null);
                      }
                    }}
                    placeholder="Paste Firebase UID or select a player on the left"
                    className="w-full min-h-[44px] rounded-xl bg-[#090c12] border border-white/[0.12] px-3.5 font-mono text-xs text-white focus:outline-none focus:border-[#e5b85c]"
                  />
                  {activeRecipientUid && (
                    <div className="be-clay-card rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <UserCheck size={15} className="text-[#34d399] shrink-0" />
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">
                            {activeRecipientLabel}
                          </div>
                          <div className="font-mono text-[10px] text-[#94a3b8] truncate">
                            {activeRecipientUid}
                          </div>
                        </div>
                      </div>
                      {activeRecipientUid === state.uid && (
                        <span className="text-[11px] font-semibold text-[#f87171] shrink-0">
                          Cannot send to self
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Currency Selection */}
                <div className="space-y-1.5">
                  <div className="text-xs font-medium text-[#e2e8f0]">Transfer Currency</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrency('whiteCash')}
                      className={`min-h-[48px] rounded-xl p-2.5 text-left border transition ${
                        currency === 'whiteCash'
                          ? 'be-glass-active border-[#e5b85c]'
                          : 'be-clay-card'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">White Cash (WC)</div>
                      <div className="font-mono text-[11px] text-[#34d399]">
                        {formatCurrency(state.whiteCash, 'whiteCash')}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrency('blackCash')}
                      className={`min-h-[48px] rounded-xl p-2.5 text-left border transition ${
                        currency === 'blackCash'
                          ? 'be-glass-active border-[#e5b85c]'
                          : 'be-clay-card'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">Black Cash (BC)</div>
                      <div className="font-mono text-[11px] text-[#cbd5e1]">
                        {formatCurrency(state.blackCash, 'blackCash')}
                      </div>
                    </button>
                  </div>
                  <div className="text-[11px] text-[#94a3b8]">
                    P2P transfers support WC &amp; BC only. BE Currency transfers are prohibited.
                  </div>
                </div>

                {/* Amount Input & Presets */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#e2e8f0] font-medium">Transfer Amount</span>
                    <span className="text-[#94a3b8] font-mono">
                      Max: {formatCurrency(availableForCurrency, currency)}
                    </span>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, Math.floor(availableForCurrency))}
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="w-full min-h-[48px] rounded-xl bg-[#090c12] border border-white/[0.12] px-4 font-mono tabular-nums text-base text-white focus:outline-none focus:border-[#e5b85c]"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {[100, 500, 2500, 10000].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAmountInput(String(val))}
                        className="be-clay-btn px-3 py-1.5 bg-[#161d2b] text-xs font-mono text-[#e2e8f0]"
                      >
                        {val.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fee & Quota Summary */}
                <div className="be-clay-card rounded-xl p-3.5 space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#94a3b8]">
                    <span>Transfer Fee</span>
                    <span className="font-mono text-[#34d399]">{formatCurrency(transferFee, currency)}</span>
                  </div>
                  <div className="flex justify-between text-[#94a3b8]">
                    <span>SIM Quota Required</span>
                    <span className="font-mono text-white">
                      {summary.simStatus.active
                        ? `1 transfer (${state.activeSim?.tradesRemaining} left · ${formatDurationRemaining(summary.simStatus.remainingMs)})`
                        : 'No active SIM'}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-white pt-1.5 border-t border-white/[0.08]">
                    <span>Recipient Receives</span>
                    <span className="font-mono text-[#e5b85c]">{formatCurrency(amountVal, currency)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={
                    !summary.simStatus.canTrade ||
                    !activeRecipientUid ||
                    activeRecipientUid === state.uid ||
                    amountVal < 1 ||
                    amountVal > availableForCurrency
                  }
                  onClick={() => setStep('confirm')}
                  className="be-gold-btn w-full min-h-[48px] text-xs font-bold disabled:opacity-45"
                >
                  Review &amp; Confirm Transfer
                </button>
              </>
            )}

            {step === 'confirm' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-base font-bold text-white">
                  <ShieldCheck size={20} className="text-[#e5b85c]" />
                  <span>Confirm EMPIRE PAY Transfer</span>
                </div>
                <p className="text-xs text-[#94a3b8]">
                  Verify recipient identity and currency amount carefully. Failed or unavailable server transfers never consume funds or SIM quota.
                </p>

                <div className="be-clay-card rounded-xl p-4 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Recipient Name</span>
                    <span className="font-bold text-white">{activeRecipientLabel}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#94a3b8]">Recipient UID</span>
                    <span className="font-mono text-[#e2e8f0] break-all text-right">
                      {activeRecipientUid}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Currency</span>
                    <span className="font-semibold text-white">
                      {currency === 'whiteCash' ? 'White Cash (WC)' : 'Black Cash (BC)'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Transfer Fee</span>
                    <span className="font-mono text-[#34d399]">{formatCurrency(0, currency)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-white/[0.08]">
                    <span className="text-white">Total Send Amount</span>
                    <span className="font-mono text-[#e5b85c]">
                      {formatCurrency(amountVal, currency)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => setStep('form')}
                    className="be-clay-btn flex-1 min-h-[46px] bg-[#161d2b] text-xs font-semibold text-white"
                  >
                    Back &amp; Edit
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void handleConfirmSend()}
                    className="be-clay-btn flex-1 min-h-[46px] bg-[#34d399] text-[#090c12] text-xs font-bold disabled:opacity-45"
                  >
                    {actionBusy ? 'Processing…' : 'Authorize & Send Now'}
                  </button>
                </div>
              </div>
            )}

            {step === 'receipt' && receiptResult && (
              <div className="space-y-4 text-center py-2">
                <div
                  className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center border ${
                    receiptResult.ok
                      ? 'bg-[#34d399]/15 border-[#34d399]/40 text-[#34d399]'
                      : 'bg-[#f87171]/15 border-[#f87171]/40 text-[#f87171]'
                  }`}
                >
                  {receiptResult.ok ? <CheckCircle2 size={30} /> : <ShieldAlert size={30} />}
                </div>
                <div>
                  <h3 className="font-[Outfit,sans-serif] text-lg font-bold text-white">
                    {receiptResult.ok ? 'Transfer Completed' : 'Transfer Declined'}
                  </h3>
                  <p className="text-xs text-[#94a3b8] mt-1">
                    {receiptResult.ok
                      ? `Sent ${formatCurrency(receiptResult.amount, receiptResult.currency)} to ${receiptResult.recipientLabel}.`
                      : receiptResult.error || 'Unable to settle transfer. Funds & SIM quota preserved.'}
                  </p>
                </div>

                <div className="be-clay-card rounded-xl p-4 space-y-2 text-xs text-left">
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Reference ID</span>
                    <span className="font-mono text-white">{receiptResult.txId || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Recipient</span>
                    <span className="font-semibold text-white">{receiptResult.recipientLabel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Amount</span>
                    <span className="font-mono font-bold text-[#e5b85c]">
                      {formatCurrency(receiptResult.amount, receiptResult.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Timestamp</span>
                    <span className="text-[#e2e8f0]">
                      {new Date(receiptResult.tsMs || Date.now()).toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    setReceiptResult(null);
                  }}
                  className="be-gold-btn w-full min-h-[46px] text-xs font-bold"
                >
                  New Transfer
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. RECEIVE MONEY */}
      {empirePayTab === 'receive' && (
        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-4">
          <div className="be-glass rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#34d399]/15 border border-[#34d399]/35 text-[#34d399] flex items-center justify-center">
                <ArrowDownLeft size={20} />
              </div>
              <div>
                <h3 className="font-[Outfit,sans-serif] text-lg font-bold text-white">
                  Receive Cash via EMPIRE PAY
                </h3>
                <p className="text-xs text-[#94a3b8]">
                  Share your Wallet ID so verified players can send White Cash or Black Cash directly.
                </p>
              </div>
            </div>

            <div className="be-clay-card rounded-xl p-4 space-y-2.5">
              <div className="text-[11px] uppercase tracking-wider text-[#94a3b8]">
                Account Holder
              </div>
              <div className="text-base font-bold text-white">{state.username}</div>
              <div className="text-[11px] uppercase tracking-wider text-[#94a3b8] pt-1">
                EMPIRE PAY Wallet ID (Firebase UID)
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-[#090c12] border border-white/[0.1] px-3 py-2.5">
                <span className="font-mono text-xs text-[#e5b85c] break-all">{state.uid}</span>
                <button
                  type="button"
                  onClick={handleCopyUid}
                  className="be-gold-btn px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 shrink-0"
                >
                  <Copy size={13} />
                  <span>Copy</span>
                </button>
              </div>
            </div>

            <div className="be-clay-card rounded-xl p-4 space-y-2 text-xs text-[#cbd5e1]">
              <div className="font-semibold text-white">How Incoming Transfers Work</div>
              <ul className="list-disc pl-4 space-y-1 text-[#94a3b8]">
                <li>Give another operator your username or copyable Wallet ID above.</li>
                <li>Only White Cash (WC) and Black Cash (BC) are supported for P2P transfers.</li>
                <li>Incoming funds credit immediately upon server verification and trigger a Bell alert.</li>
              </ul>
            </div>
          </div>

          <div className="be-glass rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-[Outfit,sans-serif] text-base font-bold text-white">
                Incoming Transfer Records ({incomingTransfers.length})
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#34d399]">
                <Radio size={12} />
                <span>Synced</span>
              </span>
            </div>
            {incomingTransfers.length === 0 ? (
              <div className="text-xs text-[#64748b] py-10 text-center">
                No incoming EMPIRE PAY transfers received yet.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06] max-h-[380px] overflow-y-auto pr-1">
                {incomingTransfers.map((tx) => (
                  <div
                    key={tx.id}
                    className="py-3 text-xs flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-white font-semibold truncate">{tx.label}</div>
                      <div className="text-[11px] text-[#64748b]">
                        {new Date(tx.tsMs).toLocaleString()}
                      </div>
                    </div>
                    <span className="font-mono font-bold text-[#34d399] shrink-0">
                      +{formatCurrency(Math.abs(tx.amount), tx.currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. CURRENCY EXCHANGE */}
      {empirePayTab === 'exchange' && <ExchangeShopView game={game} compact={compact} />}

      {/* 5. PERSONAL BANKING */}
      {empirePayTab === 'bank' && <BankView game={game} compact={compact} />}

      {/* 6. FULL FINANCIAL TRANSACTIONS LEDGER */}
      {empirePayTab === 'transactions' && (
        <div className="be-glass rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-[Outfit,sans-serif] text-base font-bold text-white">
                EMPIRE PAY Ledger ({filteredTransactions.length})
              </h3>
              <p className="text-xs text-[#94a3b8]">
                Unified stream across Wallet, Exchange, Personal Banking, and P2P transfers
              </p>
            </div>
            <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#0b0f17] border border-white/[0.08]">
              {(
                [
                  ['all', 'All'],
                  ['in', 'Credits'],
                  ['out', 'Debits'],
                  ['p2p', 'P2P'],
                  ['exchange', 'Exchange'],
                  ['bank', 'Bank'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLedgerFilter(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    ledgerFilter === id ? 'be-gold-btn' : 'text-[#94a3b8] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="text-xs text-[#64748b] py-8 text-center">
              No transactions match this filter.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06] max-h-[480px] overflow-y-auto pr-1">
              {filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="text-white font-medium truncate">{tx.label}</div>
                    <div className="text-[11px] text-[#64748b]">
                      {new Date(tx.tsMs).toLocaleString()}
                      {tx.docId ? ` · Deed ${tx.docId}` : ''}
                    </div>
                  </div>
                  <span
                    className={`font-mono tabular-nums font-semibold shrink-0 ${
                      tx.amount > 0
                        ? 'text-[#34d399]'
                        : tx.amount < 0
                          ? 'text-[#f87171]'
                          : 'text-[#e5b85c]'
                    }`}
                  >
                    {tx.amount > 0 ? '+' : ''}
                    {formatCurrency(tx.amount, tx.currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
