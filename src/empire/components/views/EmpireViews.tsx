import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  Bell,
  Briefcase,
  Building2,
  Car,
  Clock,
  CreditCard,
  FileCheck2,
  House,
  Landmark,
  LineChart,
  PauseCircle,
  PlayCircle,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { EMPIRE_SKYLINE_IMAGE } from '../../assetsMap';
import {
  BUSINESS_CATALOG,
  CRYPTO_CATALOG,
  STOCK_CATALOG,
  formatCompactCurrency,
  formatCurrency,
  formatDurationRemaining,
} from '../../config';
import {
  computeBusinessFinancials,
  findBusinessDef,
  getBusinessBeCycleStatus,
  getBusinessUpgradeStatus,
  getExchangeDailyStatus,
  getMarketQuote,
  previewBlackToWhiteExchange,
} from '../../engine';
import type { OwnedBusiness } from '../../types';
import type { EmpireGameController } from '../../useEmpireGame';
import { Storefront3DIcon } from '../EmpireIcons';

interface ViewProps {
  game: EmpireGameController;
  compact?: boolean;
}

/* ==================== A. HOME (EXECUTIVE SUMMARY DASHBOARD ONLY) ==================== */
export const HomeView: React.FC<ViewProps> = ({ game, compact }) => {
  const {
    state,
    nowMs,
    economyOverrides,
    summary,
    syncLabel,
    isOnline,
    navigateTo,
    openMobileLauncher,
    setNotificationsOpen,
  } = game;

  const stockAvgChange = useMemo(() => {
    const sum = STOCK_CATALOG.reduce(
      (a, s) => a + getMarketQuote(s, nowMs, '24h', economyOverrides).change24hPct,
      0,
    );
    return Math.round((sum / STOCK_CATALOG.length) * 10) / 10;
  }, [nowMs, economyOverrides]);

  const cryptoAvgChange = useMemo(() => {
    const sum = CRYPTO_CATALOG.reduce(
      (a, c) => a + getMarketQuote(c, nowMs, '24h', economyOverrides).change24hPct,
      0,
    );
    return Math.round((sum / CRYPTO_CATALOG.length) * 10) / 10;
  }, [nowMs, economyOverrides]);

  const stockPortfolioWc = useMemo(() => {
    if (!state) return 0;
    return STOCK_CATALOG.reduce((sum, s) => {
      const held = state.stocks[s.symbol]?.quantity || 0;
      if (held <= 0) return sum;
      return sum + held * getMarketQuote(s, nowMs, '5m', economyOverrides).price;
    }, 0);
  }, [state, nowMs, economyOverrides]);

  const cryptoPortfolioBc = useMemo(() => {
    if (!state) return 0;
    return CRYPTO_CATALOG.reduce((sum, c) => {
      const held = state.crypto[c.symbol]?.quantity || 0;
      if (held <= 0) return sum;
      return sum + held * getMarketQuote(c, nowMs, '5m', economyOverrides).price;
    }, 0);
  }, [state, nowMs, economyOverrides]);

  if (!state) return null;

  const bd = summary.netWorthBreakdown;
  const totalPositive = Math.max(1, bd.totalWc);
  const allocationSegments = [
    { label: 'Cash & Bank', val: bd.liquidWc + bd.bankWc, color: '#4ade80' },
    { label: 'Businesses', val: bd.businessesWc, color: '#e4b54a' },
    { label: 'Properties', val: bd.propertiesWc, color: '#60a5fa' },
    { label: 'Markets', val: bd.marketsWc, color: '#a78bfa' },
    { label: 'Vehicles', val: bd.vehiclesWc, color: '#94a3b8' },
  ].filter((seg) => seg.val > 0);

  const initials = state.username.slice(0, 2).toUpperCase();
  const netHourlyWc = summary.cashflow.netWhiteCashPerHour;
  const stockHoldingsCount = Object.values(state.stocks).filter((h) => h.quantity > 0).length;
  const cryptoHoldingsCount = Object.values(state.crypto).filter((h) => h.quantity > 0).length;

  return (
    <div className="space-y-4">
      {/* 1. Architectural Skyline Command Header + Treasury Strip */}
      <section className="rounded-2xl bg-[#111622] border border-white/[0.08] overflow-hidden shadow-[0_18px_48px_rgba(0,0,0,0.45)]">
        {/* Skyline Hero Banner */}
        <div className="relative p-4 sm:p-6 overflow-hidden border-b border-white/[0.08]">
          <img
            src={EMPIRE_SKYLINE_IMAGE}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none select-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#090c12] via-[#090c12]/85 to-[#090c12]/45"
          />

          <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-full bg-[#161d2b] border border-[#e5b85c]/55 flex items-center justify-center font-bold text-sm text-[#e5b85c] shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#94a3b8]">
                  <span className="truncate">{syncLabel || (isOnline ? 'Online' : 'Offline')}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#64748b]">#{state.uid.slice(0, 8)}</span>
                </div>
                <h2 className="font-[Outfit,sans-serif] text-xl sm:text-2xl font-bold text-white truncate">
                  {state.username}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setNotificationsOpen(true)}
                className="min-h-[42px] px-3.5 rounded-lg bg-[#161d2b]/90 border border-white/[0.1] hover:border-[#e5b85c]/50 text-xs font-medium text-[#e2e8f0] inline-flex items-center gap-2 whitespace-nowrap transition-colors"
              >
                <Bell size={14} className="text-[#e5b85c]" />
                <span>Alerts</span>
                {summary.unreadNotifs > 0 && (
                  <span className="font-mono tabular-nums text-[#e5b85c] font-bold">
                    {summary.unreadNotifs}
                  </span>
                )}
              </button>
              {compact && (
                <button
                  type="button"
                  onClick={openMobileLauncher}
                  className="be-gold-btn min-h-[42px] px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>Mobile</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Primary Net Worth Readout */}
          <div className="relative z-10 mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-[#94a3b8] font-medium">
                Total Net Worth
              </div>
              <div className="font-mono tabular-nums text-3xl sm:text-4xl font-bold text-white mt-0.5 tracking-tight">
                {formatCompactCurrency(summary.netWorth, 'whiteCash')}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums">
              <span className={netHourlyWc >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'}>
                {netHourlyWc >= 0 ? '+' : ''}
                {formatCompactCurrency(netHourlyWc, 'whiteCash')}/hr
              </span>
              <span className="text-white/20" aria-hidden="true">·</span>
              <span className="text-[#e5b85c]">
                +{formatCompactCurrency(summary.cashflow.bizNetBlackCash, 'blackCash')}/hr
              </span>
              {summary.pendingBizBlackCash > 0 && (
                <>
                  <span className="text-white/20" aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => navigateTo('empire', 'businesses')}
                    className="text-[#34d399] hover:underline"
                  >
                    Collect {formatCompactCurrency(summary.pendingBizBlackCash, 'blackCash')}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Hairline-Divided Three-Currency Treasury Ledger */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] bg-[#0e131e]">
          <div className="px-4 py-3.5 flex items-center justify-between sm:block">
            <div className="text-[11px] font-medium text-[#94a3b8]">Black Cash</div>
            <div className="text-right sm:text-left">
              <div className="font-mono tabular-nums text-base font-bold text-white sm:mt-1">
                {formatCompactCurrency(state.blackCash, 'blackCash')}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#64748b]">
                Pending {formatCompactCurrency(summary.pendingBizBlackCash, 'blackCash')}
              </div>
            </div>
          </div>

          <div className="px-4 py-3.5 flex items-center justify-between sm:block">
            <div className="text-[11px] font-medium text-[#94a3b8]">White Cash</div>
            <div className="text-right sm:text-left">
              <div className="font-mono tabular-nums text-base font-bold text-[#34d399] sm:mt-1">
                {formatCompactCurrency(state.whiteCash, 'whiteCash')}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#64748b]">
                Bank {formatCompactCurrency(state.bank.principalWhiteCash, 'whiteCash')}
              </div>
            </div>
          </div>

          <div className="px-4 py-3.5 flex items-center justify-between sm:block">
            <div className="text-[11px] font-medium text-[#94a3b8]">BE Currency</div>
            <div className="text-right sm:text-left">
              <div className="font-mono tabular-nums text-base font-bold text-[#e5b85c] sm:mt-1">
                {formatCurrency(state.be, 'be')}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#64748b]">
                {summary.readyBeClaimsCount > 0
                  ? `${summary.readyBeClaimsCount} cycle ready`
                  : '24h Option B cycles'}
              </div>
            </div>
          </div>
        </div>

        {/* Capital Allocation Strip */}
        <div className="px-4 sm:px-5 py-3.5 border-t border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#94a3b8]">
            <span>Capital Allocation</span>
            <span className="font-mono tabular-nums text-[#cbd5e1]">
              {allocationSegments.length} active asset classes
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[#090c12] overflow-hidden flex gap-px">
            {allocationSegments.map((seg) => (
              <div
                key={seg.label}
                style={{
                  width: `${Math.max(3, Math.round((seg.val / totalPositive) * 100))}%`,
                  backgroundColor: seg.color,
                }}
                title={`${seg.label}: ${formatCompactCurrency(seg.val, 'whiteCash')}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#94a3b8]">
            {allocationSegments.map((seg) => (
              <span key={seg.label} className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: seg.color }} />
                <span>{seg.label}</span>
                <span className="text-white">{Math.round((seg.val / totalPositive) * 100)}%</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Portfolio & Sector Command Grid */}
      <section className={`grid gap-3.5 ${compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
        {/* Businesses Summary */}
        <button
          type="button"
          onClick={() => navigateTo('empire', 'businesses')}
          className="rounded-xl bg-[#111622] border border-white/[0.08] p-4 sm:p-5 text-left hover:border-[#e5b85c]/45 transition-colors space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#e5b85c]/12 border border-[#e5b85c]/30 flex items-center justify-center text-[#e5b85c] shrink-0">
                <Briefcase size={17} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white">Business Portfolio</div>
                <div className="text-[11px] text-[#94a3b8]">
                  {summary.cashflow.operationalCount} operating · {state.businesses.length}/10 owned
                </div>
              </div>
            </div>
            <ArrowRight size={15} className="text-[#64748b] shrink-0" />
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/[0.08] pt-3 border-t border-white/[0.08] text-xs">
            <div className="pr-2">
              <div className="text-[10px] text-[#94a3b8]">Hourly Net</div>
              <div className="font-mono tabular-nums font-semibold text-[#34d399] mt-0.5 truncate">
                +{formatCompactCurrency(summary.cashflow.bizNetBlackCash, 'blackCash')}
              </div>
            </div>
            <div className="px-2.5">
              <div className="text-[10px] text-[#94a3b8]">Pending BC</div>
              <div className="font-mono tabular-nums font-semibold text-white mt-0.5 truncate">
                {formatCompactCurrency(summary.pendingBizBlackCash, 'blackCash')}
              </div>
            </div>
            <div className="pl-2.5">
              <div className="text-[10px] text-[#94a3b8]">Valuation</div>
              <div className="font-mono tabular-nums font-semibold text-[#e5b85c] mt-0.5 truncate">
                {formatCompactCurrency(bd.businessesWc, 'whiteCash')}
              </div>
            </div>
          </div>
        </button>

        {/* Properties Summary */}
        <button
          type="button"
          onClick={() => navigateTo('empire', 'properties')}
          className="rounded-xl bg-[#111622] border border-white/[0.08] p-4 sm:p-5 text-left hover:border-[#60a5fa]/45 transition-colors space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#60a5fa]/12 border border-[#60a5fa]/30 flex items-center justify-center text-[#60a5fa] shrink-0">
                <House size={17} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white">Property Portfolio</div>
                <div className="text-[11px] text-[#94a3b8]">
                  {state.properties.length} estates · {state.properties.filter((p) => p.occupied).length} leased
                </div>
              </div>
            </div>
            <ArrowRight size={15} className="text-[#64748b] shrink-0" />
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/[0.08] pt-3 border-t border-white/[0.08] text-xs">
            <div className="pr-2">
              <div className="text-[10px] text-[#94a3b8]">Rent / hr</div>
              <div className="font-mono tabular-nums font-semibold text-[#34d399] mt-0.5 truncate">
                +{formatCompactCurrency(summary.cashflow.propRentWhiteCash, 'whiteCash')}
              </div>
            </div>
            <div className="px-2.5">
              <div className="text-[10px] text-[#94a3b8]">Ready Rent</div>
              <div className="font-mono tabular-nums font-semibold text-white mt-0.5 truncate">
                {formatCompactCurrency(summary.pendingPropRent, 'whiteCash')}
              </div>
            </div>
            <div className="pl-2.5">
              <div className="text-[10px] text-[#94a3b8]">Valuation</div>
              <div className="font-mono tabular-nums font-semibold text-[#60a5fa] mt-0.5 truncate">
                {formatCompactCurrency(bd.propertiesWc, 'whiteCash')}
              </div>
            </div>
          </div>
        </button>

        {/* Stock & Crypto Markets Summary */}
        <button
          type="button"
          onClick={() => navigateTo('markets', 'stocks')}
          className="rounded-xl bg-[#111622] border border-white/[0.08] p-4 sm:p-5 text-left hover:border-[#e5b85c]/45 transition-colors space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#a78bfa]/12 border border-[#a78bfa]/30 flex items-center justify-center text-[#a78bfa] shrink-0">
                <LineChart size={17} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white">Markets &amp; Investments</div>
                <div className="text-[11px] text-[#94a3b8]">
                  {stockHoldingsCount} equities · {cryptoHoldingsCount} crypto positions
                </div>
              </div>
            </div>
            <ArrowRight size={15} className="text-[#64748b] shrink-0" />
          </div>

          <div className="grid grid-cols-3 divide-x divide-white/[0.08] pt-3 border-t border-white/[0.08] text-xs">
            <div className="pr-2">
              <div className="text-[10px] text-[#94a3b8]">Equities (WC)</div>
              <div className="font-mono tabular-nums font-semibold text-white mt-0.5 truncate">
                {formatCompactCurrency(stockPortfolioWc, 'whiteCash')}
              </div>
              <div
                className={`font-mono tabular-nums text-[10px] flex items-center gap-0.5 ${
                  stockAvgChange >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                }`}
              >
                {stockAvgChange >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {stockAvgChange >= 0 ? '+' : ''}
                {stockAvgChange}%
              </div>
            </div>
            <div className="px-2.5">
              <div className="text-[10px] text-[#94a3b8]">Crypto (BC)</div>
              <div className="font-mono tabular-nums font-semibold text-white mt-0.5 truncate">
                {formatCompactCurrency(cryptoPortfolioBc, 'blackCash')}
              </div>
              <div
                className={`font-mono tabular-nums text-[10px] flex items-center gap-0.5 ${
                  cryptoAvgChange >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                }`}
              >
                {cryptoAvgChange >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {cryptoAvgChange >= 0 ? '+' : ''}
                {cryptoAvgChange}%
              </div>
            </div>
            <div className="pl-2.5">
              <div className="text-[10px] text-[#94a3b8]">Total Equiv.</div>
              <div className="font-mono tabular-nums font-semibold text-[#e5b85c] mt-0.5 truncate">
                {formatCompactCurrency(summary.portfolioValue, 'whiteCash')}
              </div>
            </div>
          </div>
        </button>

        {/* Banking & Vehicles Summary (Side-by-side Split Card) */}
        <div className="rounded-xl bg-[#111622] border border-white/[0.08] grid grid-cols-2 divide-x divide-white/[0.08] overflow-hidden">
          <button
            type="button"
            onClick={openMobileLauncher}
            className="p-4 sm:p-5 text-left hover:bg-white/[0.025] transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between">
              <Landmark size={17} className="text-[#34d399]" />
              <span className="text-[10px] font-mono text-[#64748b] uppercase">Mobile</span>
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Personal Bank</div>
              <div className="font-mono tabular-nums text-base font-bold text-[#34d399] mt-1">
                {formatCompactCurrency(state.bank.principalWhiteCash, 'whiteCash')}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#94a3b8]">
                +{formatCompactCurrency(summary.cashflow.bankInterestWhiteCash, 'whiteCash')}/hr
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('vehicles', 'garage')}
            className="p-4 sm:p-5 text-left hover:bg-white/[0.025] transition-colors flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between">
              <Car size={17} className="text-[#60a5fa]" />
              <ArrowRight size={14} className="text-[#64748b]" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">Vehicles Fleet</div>
              <div className="font-mono tabular-nums text-base font-bold text-white mt-1">
                {state.vehicles.length} {state.vehicles.length === 1 ? 'vehicle' : 'vehicles'}
              </div>
              <div className="text-[11px] font-mono tabular-nums text-[#94a3b8]">
                Resale {formatCompactCurrency(bd.vehiclesWc, 'whiteCash')}
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Recent Activity & Alerts Feed */}
      <section className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        <div className="rounded-xl bg-[#111622] border border-white/[0.08] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-[Outfit,sans-serif] text-sm font-semibold text-white">
              Recent Activity
            </h3>
            <button
              type="button"
              onClick={openMobileLauncher}
              className="text-xs text-[#94a3b8] hover:text-[#e5b85c] inline-flex items-center gap-1 transition-colors"
            >
              <span>Open Mobile</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {state.transactions.slice(0, 4).map((tx) => (
              <div key={tx.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="text-white font-medium truncate">{tx.label}</div>
                  <div className="text-[11px] font-mono text-[#64748b]">
                    {new Date(tx.tsMs).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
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
                  {formatCompactCurrency(tx.amount, tx.currency)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-[#111622] border border-white/[0.08] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-[Outfit,sans-serif] text-sm font-semibold text-white flex items-center gap-2">
              <Bell size={15} className="text-[#e5b85c]" />
              <span>Important Notifications</span>
            </h3>
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              className="text-xs text-[#94a3b8] hover:text-[#e5b85c] inline-flex items-center gap-1 transition-colors"
            >
              <span>All Alerts</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {state.notifications.length === 0 ? (
              <div className="text-xs text-[#64748b] py-6 text-center">
                No notifications yet.
              </div>
            ) : (
              state.notifications.slice(0, 3).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setNotificationsOpen(true)}
                  className="w-full text-left py-2.5 hover:bg-white/[0.02] px-1 rounded transition-colors flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-white truncate">{n.title}</div>
                    <div className="text-[11px] text-[#94a3b8] truncate">{n.body}</div>
                  </div>
                  <span className="text-[10px] font-mono text-[#64748b] shrink-0">
                    {new Date(n.tsMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

/* ==================== B. WALLET (CENTRAL CURRENCY MANAGEMENT) ==================== */
export const WalletView: React.FC<ViewProps> = ({ game }) => {
  const { state, summary, navigateTo } = game;
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'in' | 'out'>('all');
  if (!state) return null;

  const txs = state.transactions.filter((tx) =>
    ledgerFilter === 'all' ? true : ledgerFilter === 'in' ? tx.amount >= 0 : tx.amount < 0,
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-4">
        {/* Tap-to-Pay NFC Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#1d2436] via-[#111622] to-[#090c12] border border-[#e5b85c]/40 p-6 flex flex-col justify-between min-h-[210px] shadow-[0_16px_40px_rgba(0,0,0,0.55)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#e5b85c]">
              <CreditCard size={16} />
              <span>EMPIRE PAY CARD</span>
            </div>
            <span className="text-[11px] text-[#94a3b8] font-mono">NFC ACTIVE</span>
          </div>
          <div className="font-mono tabular-nums text-lg sm:text-xl tracking-widest text-white my-5">
            4582 •••• •••• 4829
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase text-[#94a3b8]">Account Holder</div>
              <div className="text-sm font-semibold text-white uppercase">{state.username}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => game.setEmpirePayTab('exchange')}
                className="be-clay-btn be-gold-btn px-3.5 py-2 text-xs font-bold whitespace-nowrap"
              >
                Convert BC → WC
              </button>
              <button
                type="button"
                onClick={() => navigateTo('records', 'purchases')}
                className="be-clay-btn px-3.5 py-2 bg-[#161d2b] text-xs text-white font-semibold whitespace-nowrap"
              >
                Purchase History
              </button>
            </div>
          </div>
        </div>

        {/* Authoritative Available + Pending Summary */}
        <div className="be-glass rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Wallet size={18} className="text-[#e5b85c]" />
              <span>Authoritative Wallet Balances</span>
            </div>
            <span className="text-xs font-mono text-[#94a3b8]">
              Net Worth: {formatCompactCurrency(summary.netWorth, 'whiteCash')}
            </span>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="be-clay-card rounded-xl px-4 py-3 flex justify-between items-center">
              <div>
                <div className="text-[#f1f5f9] font-medium">Black Cash</div>
                <div className="text-[11px] text-[#94a3b8]">
                  Pending in Businesses: {formatCompactCurrency(summary.pendingBizBlackCash, 'blackCash')}
                </div>
              </div>
              <span className="font-mono tabular-nums font-bold text-white">
                {formatCurrency(state.blackCash, 'blackCash')}
              </span>
            </div>

            <div className="be-clay-card rounded-xl px-4 py-3 flex justify-between items-center">
              <div>
                <div className="text-[#f1f5f9] font-medium">White Cash</div>
                <div className="text-[11px] text-[#94a3b8]">
                  Pending Rent + Interest: {formatCompactCurrency(summary.pendingPropRent + state.bank.accruedInterestWhiteCash, 'whiteCash')}
                </div>
              </div>
              <span className="font-mono tabular-nums font-bold text-[#34d399]">
                {formatCurrency(state.whiteCash, 'whiteCash')}
              </span>
            </div>

            <div className="be-clay-card rounded-xl px-4 py-3 flex justify-between items-center">
              <div>
                <div className="text-[#f1f5f9] font-medium">BE Currency</div>
                <div className="text-[11px] text-[#94a3b8]">
                  {summary.readyBeClaimsCount > 0 ? `${summary.readyBeClaimsCount} 24h BE claim ready` : 'Earned via Option B cycles'}
                </div>
              </div>
              <span className="font-mono tabular-nums font-bold text-[#e5b85c]">
                {formatCurrency(state.be, 'be')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Currency Activity Ledger */}
      <div className="be-glass rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-[Outfit,sans-serif] text-base font-semibold text-white">
            Currency Activity ({txs.length})
          </h3>
          <div className="inline-flex rounded-xl p-1 bg-[#0b0f17] border border-white/[0.08]">
            {(['all', 'in', 'out'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setLedgerFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                  ledgerFilter === f ? 'be-gold-btn' : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                {f === 'all' ? 'All Activity' : f === 'in' ? 'Credits' : 'Debits'}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-white/[0.06] max-h-[420px] overflow-y-auto pr-1">
          {txs.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between gap-3 py-3 text-xs"
            >
              <div className="min-w-0">
                <div className="text-white font-medium truncate">{tx.label}</div>
                <div className="text-[11px] text-[#64748b] mt-0.5">
                  {new Date(tx.tsMs).toLocaleString()}
                  {tx.docId ? ` · Deed ${tx.docId}` : ''}
                </div>
              </div>
              <div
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
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ==================== C. CURRENCY EXCHANGE (BC -> WC ONLY) ==================== */
export const ExchangeShopView: React.FC<ViewProps> = ({ game }) => {
  const { state, nowMs, actions } = game;
  const [amountInput, setAmountInput] = useState('10000');
  if (!state) return null;

  const submitted = Math.max(0, Math.floor(Number(amountInput) || 0));
  const preview = previewBlackToWhiteExchange(state, submitted, nowMs);
  const daily = getExchangeDailyStatus(state, nowMs);
  const pctUsed = Math.min(100, Math.round((daily.used / daily.limit) * 100));
  const presets = [100, 1000, 10000, 50000, 100000, 500000];
  const exchangeHistory = state.transactions.filter((t) => t.kind === 'convert');

  const handleOpenCheckout = () => {
    actions.requestPurchase({
      action: 'convert_black',
      itemId: 'currency_exchange_bc_wc',
      itemName: `Exchange to ${formatCurrency(preview.whiteReceived, 'whiteCash')}`,
      itemCategory: 'Currency Exchange Settlement',
      itemDescription: `Convert ${formatCurrency(preview.cleanSubmitted, 'blackCash')} (2% tax deducted first) into White Cash.`,
      currency: 'blackCash',
      amount: preview.cleanSubmitted,
      tax: preview.taxBlack,
      fees: 0,
      payload: { amount: preview.cleanSubmitted },
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-4">
      <div className="be-glass rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#e5b85c]/12 border border-[#e5b85c]/35 flex items-center justify-center text-[#e5b85c]">
              <ArrowRightLeft size={20} />
            </div>
            <div>
              <h2 className="font-[Outfit,sans-serif] text-xl font-semibold text-white">
                Currency Exchange
              </h2>
              <p className="text-xs text-[#94a3b8]">
                Black Cash → White Cash ONLY · 100 BC = 25 WC · 2% exchange tax
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-[#94a3b8]">Available Black Cash</div>
            <div className="font-mono tabular-nums text-base font-bold text-white">
              {formatCurrency(state.blackCash, 'blackCash')}
            </div>
          </div>
        </div>

        {/* Daily Limit Meter */}
        <div className="be-clay-card rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#e2e8f0] font-medium">Daily Player Conversion Limit</span>
            <span className="font-mono tabular-nums text-white">
              {formatCurrency(daily.used, 'blackCash')} / {formatCurrency(daily.limit, 'blackCash')}
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#090c12] overflow-hidden border border-white/[0.08]">
            <div
              className="h-full bg-gradient-to-r from-[#e5b85c] to-[#d99f38] rounded-full transition-all"
              style={{ width: `${pctUsed}%` }}
            />
          </div>
          <div className="text-[11px] text-[#94a3b8]">
            Remaining today:{' '}
            <span className="text-[#e5b85c] font-mono tabular-nums">
              {formatCurrency(daily.remaining, 'blackCash')}
            </span>{' '}
            (Failed attempts never deduct tax or quota)
          </div>
        </div>

        {/* Calculator */}
        <div className="space-y-3">
          <label className="block text-xs font-medium text-[#e2e8f0]">
            Black Cash Amount (multiples of 100 BC)
          </label>
          <input
            type="number"
            min={100}
            step={100}
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full min-h-[48px] rounded-xl bg-[#090c12] border border-white/[0.12] px-4 font-mono tabular-nums text-base text-white focus:outline-none focus:border-[#e5b85c]"
          />
          <div className="flex flex-wrap gap-2">
            {presets.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAmountInput(String(val))}
                className="be-clay-btn px-3 py-1.5 bg-[#161d2b] text-xs font-mono text-[#e2e8f0]"
              >
                {val.toLocaleString()} BC
              </button>
            ))}
          </div>
        </div>

        <div className="be-clay-card rounded-xl p-4 space-y-2 text-xs">
          <div className="flex justify-between text-[#94a3b8]">
            <span>Submitted Black Cash</span>
            <span className="font-mono tabular-nums text-white">
              {formatCurrency(preview.cleanSubmitted, 'blackCash')}
            </span>
          </div>
          <div className="flex justify-between text-[#f87171]">
            <span>Exchange Tax (2%)</span>
            <span className="font-mono tabular-nums">-{formatCurrency(preview.taxBlack, 'blackCash')}</span>
          </div>
          <div className="flex justify-between text-[#94a3b8]">
            <span>Net Black Cash Converted</span>
            <span className="font-mono tabular-nums text-white">
              {formatCurrency(preview.netBlackAfterTax, 'blackCash')}
            </span>
          </div>
          <div className="flex justify-between text-sm font-semibold text-[#34d399] pt-2 border-t border-white/[0.08]">
            <span>White Cash Credited (100 BC = 25 WC)</span>
            <span className="font-mono tabular-nums">
              +{formatCurrency(preview.whiteReceived, 'whiteCash')}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={!preview.validBlock}
          onClick={handleOpenCheckout}
          className="be-clay-btn be-gold-btn w-full min-h-[48px] font-bold text-sm disabled:opacity-45"
        >
          {preview.validBlock ? 'Confirm & Sign Exchange Agreement' : 'Enter multiples of 100 BC'}
        </button>
      </div>

      {/* Dedicated Exchange History Panel */}
      <div className="be-glass rounded-2xl p-5 flex flex-col gap-3">
        <h3 className="font-[Outfit,sans-serif] text-base font-semibold text-white">
          Exchange History ({exchangeHistory.length})
        </h3>
        {exchangeHistory.length === 0 ? (
          <div className="text-xs text-[#64748b] py-6 text-center">
            No currency exchanges completed yet.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] max-h-[520px] overflow-y-auto pr-1">
            {exchangeHistory.map((ex) => (
              <div
                key={ex.id}
                className="py-2.5 text-xs flex justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-white font-medium truncate">{ex.label}</div>
                  <div className="text-[11px] text-[#64748b]">
                    {new Date(ex.tsMs).toLocaleString()}
                  </div>
                </div>
                <span className="font-mono tabular-nums text-[#34d399] shrink-0">
                  {ex.amount >= 0 ? '+' : ''}
                  {formatCurrency(ex.amount, ex.currency)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ==================== D. BUSINESS (MARKETPLACE, MY BUSINESSES, DETAILS, UPGRADES) ==================== */
export const BusinessesView: React.FC<ViewProps> = ({ game }) => {
  const { state, nowMs, economyOverrides, actions } = game;
  const [tab, setTab] = useState<'owned' | 'market'>(
    state && state.businesses.length > 0 ? 'owned' : 'market',
  );
  const [selectedBizId, setSelectedBizId] = useState<string | null>(
    state?.businesses[0]?.id || null,
  );
  const [detailSubTab, setDetailSubTab] = useState<'manage' | 'expenses' | 'upgrades'>('manage');

  if (!state) return null;

  const activeBiz: OwnedBusiness | null =
    state.businesses.find((b) => b.id === selectedBizId) || state.businesses[0] || null;
  const activeDef = activeBiz ? findBusinessDef(activeBiz.catalogId) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[Outfit,sans-serif] text-xl font-semibold text-white">
            Business Operations
          </h2>
          <p className="text-xs text-[#94a3b8]">
            10 commercial sectors · Manual Option A (Black Cash) vs Option B (24h BE Cycle) · Levels 1–10
          </p>
        </div>
        <div className="inline-flex rounded-xl p-1 bg-[#0b0f17] border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setTab('owned')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
              tab === 'owned' ? 'be-gold-btn' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            My Businesses ({state.businesses.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('market')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
              tab === 'market' ? 'be-gold-btn' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            Marketplace (10)
          </button>
        </div>
      </div>

      {tab === 'owned' && (
        <>
          {state.businesses.length === 0 ? (
            <div className="be-glass rounded-2xl p-8 text-center space-y-3">
              <Storefront3DIcon size={46} className="mx-auto" />
              <div className="text-base font-semibold text-white">No businesses owned yet</div>
              <p className="text-xs text-[#94a3b8] max-w-md mx-auto">
                All 10 business types are immediately accessible. Convert starter Black Cash to White Cash and acquire your first business.
              </p>
              <button
                type="button"
                onClick={() => setTab('market')}
                className="be-clay-btn be-gold-btn px-5 py-2.5 text-xs font-bold"
              >
                Open Business Marketplace
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.95fr] gap-4 items-start">
              {/* Left: Owned Business List */}
              <div className="space-y-3">
                {state.businesses.map((biz) => {
                  const def = findBusinessDef(biz.catalogId);
                  if (!def) return null;
                  const upg = getBusinessUpgradeStatus(biz, def, nowMs);
                  const beStatus = getBusinessBeCycleStatus(biz, nowMs);
                  const fin = computeBusinessFinancials(def, biz.level, upg.isUpgrading, economyOverrides);
                  const selected = activeBiz?.id === biz.id;

                  return (
                    <div
                      key={biz.id}
                      onClick={() => setSelectedBizId(biz.id)}
                      className={`rounded-xl p-4 cursor-pointer transition space-y-3 ${
                        selected ? 'be-glass be-glass-active' : 'be-glass hover:border-white/[0.18]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-lg bg-[#161d2b] border border-white/[0.08] flex items-center justify-center shrink-0">
                            {def.id === 'biz_bank' ? (
                              <Landmark size={20} className="text-[#e5b85c]" />
                            ) : (
                              <Storefront3DIcon size={28} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[11px] text-[#94a3b8]">
                              <span className="font-mono text-[#e5b85c] font-semibold">
                                Lv. {biz.level}/10
                              </span>
                              <span>·</span>
                              <span className="truncate">{def.category}</span>
                              <span>·</span>
                              <span className={biz.operational ? 'text-[#34d399]' : 'text-[#f87171]'}>
                                {biz.operational ? 'Operating' : 'Paused'}
                              </span>
                            </div>
                            <h3 className="font-[Outfit,sans-serif] text-base font-semibold text-white truncate">
                              {def.name}
                            </h3>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              actions.openDocument(biz.ownershipDocId || biz.id);
                            }}
                            title="Open Ownership Deed in Documents"
                            className="be-clay-btn p-2 bg-[#161d2b] text-[#e5b85c]"
                          >
                            <FileCheck2 size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void actions.toggleBusiness(biz.id);
                            }}
                            title={biz.operational ? 'Pause Operations' : 'Resume Operations'}
                            className="be-clay-btn p-2 bg-[#161d2b] text-white"
                          >
                            {biz.operational ? <PauseCircle size={15} /> : <PlayCircle size={15} />}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 divide-x divide-white/[0.08] pt-2.5 border-t border-white/[0.08] text-xs">
                        <div className="pr-2">
                          <div className="text-[10px] text-[#94a3b8]">Net / hr</div>
                          <div className="font-mono tabular-nums font-semibold text-[#34d399]">
                            {formatCompactCurrency(fin.netPerHour, 'blackCash')}
                          </div>
                        </div>
                        <div className="px-2.5">
                          <div className="text-[10px] text-[#94a3b8]">
                            {beStatus.locked ? 'BE Cycle' : 'Ready BC'}
                          </div>
                          <div className="font-mono tabular-nums font-semibold text-[#e5b85c]">
                            {beStatus.locked
                              ? beStatus.ready
                                ? `BE ${biz.pendingBeRewardAmount || def.beRewardPerCycle}`
                                : formatDurationRemaining(beStatus.remainingMs)
                              : formatCompactCurrency(biz.uncollectedProfitBlackCash, 'blackCash')}
                          </div>
                        </div>
                        <div className="pl-2.5">
                          <div className="text-[10px] text-[#94a3b8]">Next Upgrade</div>
                          <div className="font-mono tabular-nums font-semibold text-white truncate">
                            {upg.isMaxLevel
                              ? 'Max Lv.10'
                              : upg.isUpgrading
                                ? formatDurationRemaining(upg.upgradeRemainingMs)
                                : upg.nextStep
                                  ? formatCompactCurrency(upg.nextStep.cost, upg.nextStep.currency)
                                  : '—'}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Right: Dedicated Business Detail, Collection & Upgrade Inspector */}
              {activeBiz && activeDef && (
                <div className="be-glass rounded-2xl p-5 space-y-4 sticky top-20">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-white/[0.08]">
                    <div>
                      <div className="text-xs text-[#e5b85c] font-medium">{activeDef.businessModel}</div>
                      <h3 className="font-[Outfit,sans-serif] text-xl font-bold text-white">
                        {activeDef.name} (Lv. {activeBiz.level}/10)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => actions.openDocument(activeBiz.ownershipDocId || activeBiz.id)}
                      className="text-xs text-[#cbd5e1] hover:text-[#e5b85c] inline-flex items-center gap-1"
                    >
                      <FileCheck2 size={14} /> View Deed
                    </button>
                  </div>

                  {/* Subsection Switcher */}
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0b0f17] border border-white/[0.08]">
                    {(['manage', 'expenses', 'upgrades'] as const).map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setDetailSubTab(sub)}
                        className={`min-h-[38px] rounded-lg text-xs font-semibold capitalize ${
                          detailSubTab === sub ? 'be-gold-btn' : 'text-[#94a3b8] hover:text-white'
                        }`}
                      >
                        {sub === 'manage' ? 'Profit & Status' : sub === 'expenses' ? 'Stats & Costs' : 'Upgrades'}
                      </button>
                    ))}
                  </div>

                  {detailSubTab === 'manage' && (() => {
                    const beStatus = getBusinessBeCycleStatus(activeBiz, nowMs);
                    return (
                      <div className="space-y-3">
                        <div className="be-clay-card rounded-xl p-4 space-y-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#e2e8f0] font-medium">
                              {beStatus.locked ? '24h BE Generation Active' : 'Manual Profit Collection Choice'}
                            </span>
                            <span className="font-mono tabular-nums font-bold text-[#e5b85c]">
                              {beStatus.locked
                                ? beStatus.ready
                                  ? `BE ${activeBiz.pendingBeRewardAmount || activeDef.beRewardPerCycle} READY`
                                  : formatDurationRemaining(beStatus.remainingMs)
                                : formatCurrency(activeBiz.uncollectedProfitBlackCash, 'blackCash')}
                            </span>
                          </div>

                          {!beStatus.locked ? (
                            <div className="space-y-2">
                              <button
                                type="button"
                                disabled={!activeBiz.operational || activeBiz.uncollectedProfitBlackCash < 1}
                                onClick={() => void actions.collectBusinessBlackCash(activeBiz.id)}
                                className="be-clay-btn w-full min-h-[44px] bg-[#161d2b] text-white text-xs font-semibold disabled:opacity-45"
                              >
                                Option A: Collect Black Cash (0 BE)
                              </button>
                              <button
                                type="button"
                                disabled={!activeBiz.operational}
                                onClick={() => void actions.chooseBusinessBeCycle(activeBiz.id)}
                                className="be-clay-btn be-gold-btn w-full min-h-[44px] text-xs font-bold disabled:opacity-45"
                              >
                                Option B: Lock 24h for BE {activeDef.beRewardPerCycle} (0 Black Cash)
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!beStatus.ready || !activeBiz.operational}
                              onClick={() => void actions.claimBusinessBeReward(activeBiz.id)}
                              className="be-clay-btn be-gold-btn w-full min-h-[44px] text-xs font-bold disabled:opacity-45"
                            >
                              {beStatus.ready
                                ? `Claim BE ${activeBiz.pendingBeRewardAmount || activeDef.beRewardPerCycle}`
                                : `24h Timer: ${formatDurationRemaining(beStatus.remainingMs)}`}
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="be-clay-card rounded-xl p-3">
                            <div className="text-[11px] text-[#94a3b8]">Lifetime Net Profit</div>
                            <div className="font-mono tabular-nums font-bold text-[#34d399] mt-0.5">
                              {formatCurrency(activeBiz.lifetimeNetProfit, 'blackCash')}
                            </div>
                          </div>
                          <div className="be-clay-card rounded-xl p-3">
                            <div className="text-[11px] text-[#94a3b8]">Lifetime BE Earned</div>
                            <div className="font-mono tabular-nums font-bold text-[#e5b85c] mt-0.5">
                              {formatCurrency(activeBiz.lifetimeBeEarned, 'be')}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={Boolean(activeBiz.pendingUpgrade)}
                          onClick={() => void actions.sellBusiness(activeBiz.id)}
                          className="be-clay-btn w-full min-h-[44px] bg-[#241318] border-[#f87171]/35 text-[#fca5a5] text-xs font-semibold disabled:opacity-40"
                        >
                          Sell Business ({Math.round(activeDef.resaleRate * 100)}% White Cash Liquidation)
                        </button>
                      </div>
                    );
                  })()}

                  {detailSubTab === 'expenses' && (() => {
                    const fin = computeBusinessFinancials(
                      activeDef,
                      activeBiz.level,
                      Boolean(activeBiz.pendingUpgrade),
                      economyOverrides,
                    );
                    return (
                      <div className="be-clay-card rounded-xl p-4 space-y-2 text-xs">
                        <div className="font-semibold text-white pb-1">
                          Hourly Operating Ledger (Lv.{activeBiz.level})
                        </div>
                        <div className="flex justify-between text-[#cbd5e1]">
                          <span>Gross Revenue</span>
                          <span className="font-mono tabular-nums text-white">{formatCurrency(fin.grossPerHour, 'blackCash')}</span>
                        </div>
                        <div className="flex justify-between text-[#f87171]">
                          <span>Staff Salaries</span>
                          <span className="font-mono tabular-nums">-{formatCurrency(fin.expenses.salaries, 'blackCash')}</span>
                        </div>
                        <div className="flex justify-between text-[#f87171]">
                          <span>Commercial Rent</span>
                          <span className="font-mono tabular-nums">-{formatCurrency(fin.expenses.rent, 'blackCash')}</span>
                        </div>
                        <div className="flex justify-between text-[#f87171]">
                          <span>Electricity & Utilities</span>
                          <span className="font-mono tabular-nums">-{formatCurrency(fin.expenses.electricity, 'blackCash')}</span>
                        </div>
                        <div className="flex justify-between text-[#f87171]">
                          <span>Maintenance & Upkeep</span>
                          <span className="font-mono tabular-nums">-{formatCurrency(fin.expenses.maintenance, 'blackCash')}</span>
                        </div>
                        <div className="flex justify-between text-[#f87171]">
                          <span>Other Overhead</span>
                          <span className="font-mono tabular-nums">-{formatCurrency(fin.expenses.other, 'blackCash')}</span>
                        </div>
                        <div className="flex justify-between text-[#f87171]">
                          <span>Corporate Tax ({Math.round(activeDef.taxRate * 100)}%)</span>
                          <span className="font-mono tabular-nums">-{formatCurrency(fin.taxPerHour, 'blackCash')}</span>
                        </div>
                        <div className="flex justify-between text-sm font-semibold text-[#34d399] pt-2 border-t border-white/[0.08]">
                          <span>Net Hourly Profit</span>
                          <span className="font-mono tabular-nums">{formatCurrency(fin.netPerHour, 'blackCash')}</span>
                        </div>
                      </div>
                    );
                  })()}

                  {detailSubTab === 'upgrades' && (() => {
                    const upg = getBusinessUpgradeStatus(activeBiz, activeDef, nowMs);
                    return (
                      <div className="space-y-3">
                        <div className="be-clay-card rounded-xl p-3.5 text-xs space-y-2">
                          {upg.isMaxLevel && (
                            <div className="text-[#34d399] font-semibold">Maximum Level 10 Reached</div>
                          )}
                          {upg.isUpgrading && (
                            <div className="text-[#e5b85c] flex items-center gap-1.5 font-medium">
                              <Clock size={14} />
                              <span>
                                Expanding to Lv.{upg.nextStep?.toLevel} ({formatDurationRemaining(upg.upgradeRemainingMs)} left)
                              </span>
                            </div>
                          )}
                          {!upg.isMaxLevel && !upg.isUpgrading && upg.nextStep && (
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <div className="font-semibold text-white">
                                  Next Level {upg.nextStep.toLevel} ({formatCurrency(upg.nextStep.cost, upg.nextStep.currency)})
                                </div>
                                <div className="text-[11px] text-[#94a3b8]">
                                  {upg.eligibilityRemainingMs > 0
                                    ? `Operating eligibility in ${formatDurationRemaining(upg.eligibilityRemainingMs)}`
                                    : 'Eligible for upgrade contract'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!upg.eligible}
                                onClick={() =>
                                  actions.requestPurchase({
                                    action: 'business_upgrade',
                                    itemId: `${activeDef.id}_lv${upg.nextStep!.toLevel}`,
                                    itemName: `${activeDef.name} Lv.${upg.nextStep!.toLevel}`,
                                    itemCategory: 'Business Expansion Contract',
                                    itemDescription: `Timer: ${upg.nextStep!.upgradeDurationMinutes}m · Rev ${upg.nextStep!.revenueMultiplier}x`,
                                    currency: upg.nextStep!.currency,
                                    amount: upg.nextStep!.cost,
                                    payload: { businessId: activeBiz.id },
                                  })
                                }
                                className="be-clay-btn be-gold-btn px-4 py-2 text-xs font-bold disabled:opacity-45 whitespace-nowrap"
                              >
                                Upgrade
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 text-xs">
                          {activeDef.upgradeSchedule.map((step) => {
                            const done = activeBiz.level >= step.toLevel;
                            return (
                              <div
                                key={step.toLevel}
                                className={`flex justify-between px-3 py-2 rounded-lg border ${
                                  done
                                    ? 'bg-[#34d399]/10 border-[#34d399]/30 text-[#34d399]'
                                    : 'bg-[#0b0f17] border-white/[0.08] text-[#e2e8f0]'
                                }`}
                              >
                                <span>
                                  Lv.{step.fromLevel}→{step.toLevel} · {step.eligibilityHoursRequired}h ops · {step.upgradeDurationMinutes}m
                                </span>
                                <span className="font-mono tabular-nums">{formatCurrency(step.cost, step.currency)}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {tab === 'market' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {BUSINESS_CATALOG.map((def) => {
            const fin = computeBusinessFinancials(def, 1, false, economyOverrides);
            const ownedCount = state.businesses.filter((b) => b.catalogId === def.id).length;
            return (
              <div key={def.id} className="be-glass rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-[#94a3b8]">{def.category}</span>
                    {ownedCount > 0 && (
                      <span className="font-mono text-[#34d399]">Owned ×{ownedCount}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#161d2b] border border-white/[0.08] flex items-center justify-center shrink-0">
                      {def.id === 'biz_bank' ? (
                        <Landmark size={20} className="text-[#e5b85c]" />
                      ) : (
                        <Storefront3DIcon size={26} />
                      )}
                    </div>
                    <h3 className="font-[Outfit,sans-serif] text-lg font-semibold text-white">
                      {def.name}
                    </h3>
                  </div>
                  <p className="text-xs text-[#94a3b8] mt-2 leading-relaxed">{def.description}</p>

                  <div className="mt-3 be-clay-card rounded-xl p-3 space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#94a3b8]">Gross / hr</span>
                      <span className="font-mono tabular-nums text-white">{formatCurrency(fin.grossPerHour, 'blackCash')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94a3b8]">Expenses + Tax / hr</span>
                      <span className="font-mono tabular-nums text-[#f87171]">
                        -{formatCurrency(fin.expensePerHour + fin.taxPerHour, 'blackCash')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94a3b8]">Net / hr (Option A)</span>
                      <span className="font-mono tabular-nums text-[#34d399]">{formatCurrency(fin.netPerHour, 'blackCash')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94a3b8]">24h Option B Yield</span>
                      <span className="font-mono tabular-nums text-[#e5b85c]">{def.beRewardPerCycle} BE / 24h</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] uppercase text-[#94a3b8]">Deed Price</div>
                    <div className="font-mono tabular-nums text-base font-bold text-white">
                      {formatCurrency(def.purchasePriceWhiteCash, 'whiteCash')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      actions.requestPurchase({
                        action: 'business_buy',
                        itemId: def.id,
                        itemName: def.name,
                        itemCategory: `Business · ${def.category}`,
                        itemDescription: `${def.businessModel} — Initial Level 1 Deed`,
                        currency: 'whiteCash',
                        amount: def.purchasePriceWhiteCash,
                        payload: { catalogId: def.id },
                      })
                    }
                    className="be-clay-btn be-gold-btn min-h-[44px] px-4 text-xs font-bold whitespace-nowrap"
                  >
                    Acquire Deed
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
