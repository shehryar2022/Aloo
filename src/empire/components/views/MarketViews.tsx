import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Clock, Coins, LineChart, TrendingDown, TrendingUp } from 'lucide-react';
import {
  BE_ECONOMY_CONFIG,
  CRYPTO_CATALOG,
  STOCK_CATALOG,
  formatCurrency,
} from '../../config';
import { getMarketQuote } from '../../engine';
import type { EmpireGameController, MarketChartRange } from '../../useEmpireGame';

interface MarketViewProps {
  game: EmpireGameController;
  mode: 'stock' | 'crypto';
}

const CHART_RANGES: Array<{ id: MarketChartRange; label: string }> = [
  { id: '5m', label: '5m' },
  { id: '1h', label: '1h' },
  { id: '24h', label: '24h' },
  { id: '7d', label: '7d' },
  { id: 'all', label: 'All' },
];

export const MarketView: React.FC<MarketViewProps> = ({ game, mode }) => {
  const {
    state,
    nowMs,
    economyOverrides,
    marketRange,
    setMarketRange,
    liveQuotes,
    actionBusy,
    actions,
  } = game;
  const catalog = mode === 'stock' ? STOCK_CATALOG : CRYPTO_CATALOG;
  const [selectedSymbol, setSelectedSymbol] = useState(catalog[0].symbol);
  const [qtyInput, setQtyInput] = useState(mode === 'stock' ? '5' : '1');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    setSelectedSymbol(mode === 'stock' ? STOCK_CATALOG[0].symbol : CRYPTO_CATALOG[0].symbol);
    setQtyInput(mode === 'stock' ? '5' : '1');
    setShowHistory(false);
  }, [mode]);

  const activeDef = catalog.find((c) => c.symbol === selectedSymbol) || catalog[0];
  const currentBucket = Math.floor(nowMs / BE_ECONOMY_CONFIG.MARKET_BUCKET_MS);
  const bucketMs = BE_ECONOMY_CONFIG.MARKET_BUCKET_MS;
  const secondsUntilTick = Math.max(
    1,
    Math.ceil(((currentBucket + 1) * bucketMs - nowMs) / 1000),
  );

  const quote = useMemo(() => {
    const serverQuote = liveQuotes[activeDef.symbol];
    if (
      serverQuote &&
      Math.floor((serverQuote.nextTickAtMs - 1) / bucketMs) === currentBucket &&
      serverQuote.history.length >= 2
    ) {
      return serverQuote;
    }
    return getMarketQuote(activeDef, nowMs, marketRange, economyOverrides);
  }, [activeDef, liveQuotes, currentBucket, bucketMs, nowMs, marketRange, economyOverrides]);

  const svgChart = useMemo(() => {
    const pts = quote.history;
    if (pts.length < 2) return { line: '', area: '' };
    const min = Math.min(...pts.map((p) => p.price));
    const max = Math.max(...pts.map((p) => p.price));
    const span = Math.max(0.01, max - min);
    const coords = pts.map((p, idx) => {
      const x = (idx / (pts.length - 1)) * 560;
      const y = 148 - ((p.price - min) / span) * 124;
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });
    const line = coords.map((c) => `${c.x},${c.y}`).join(' ');
    const area = `0,156 ${line} 560,156`;
    return { line, area };
  }, [quote]);

  if (!state) return null;

  const isCrypto = mode === 'crypto';
  const tradeCurrency = isCrypto ? 'blackCash' : 'whiteCash';
  const unitPrefix = isCrypto ? 'BC' : 'WC';
  const holdingsMap = isCrypto ? state.crypto : state.stocks;
  const holding = holdingsMap[activeDef.symbol];
  const qty = Math.max(
    0,
    isCrypto
      ? Math.round((Number(qtyInput) || 0) * 100) / 100
      : Math.floor(Number(qtyInput) || 0),
  );

  const feeRate = isCrypto
    ? economyOverrides.cryptoFeeRate
    : economyOverrides.stockFeeRate;
  const rawOrderAmount = Math.round(qty * quote.price * 100) / 100;
  const estimatedFee = Math.round(rawOrderAmount * feeRate * 100) / 100;
  const totalBuyCost = Math.round((rawOrderAmount + estimatedFee) * 100) / 100;

  const holdingAvgCost = holding
    ? (isCrypto ? holding.avgCostBlackCash ?? holding.avgCostWhiteCash : holding.avgCostWhiteCash)
    : 0;
  const unrealizedPnl = holding
    ? Math.round((quote.price - holdingAvgCost) * holding.quantity * 100) / 100
    : 0;

  // Crypto sell settlement preview (Profit = BC principal + WC profit | Loss/Even = BC only)
  const netSellProceeds = Math.max(0, Math.round((rawOrderAmount - estimatedFee) * 100) / 100);
  const sellPrincipalCost = Math.round(holdingAvgCost * qty * 100) / 100;
  const sellIsProfit = netSellProceeds > sellPrincipalCost;
  const projectedSellWcProfit =
    isCrypto && sellIsProfit
      ? Math.round((netSellProceeds - sellPrincipalCost) * BE_ECONOMY_CONFIG.CRYPTO_PROFIT_WC_RATIO * 100) / 100
      : 0;
  const projectedSellBcReturn = isCrypto
    ? sellIsProfit
      ? sellPrincipalCost
      : netSellProceeds
    : netSellProceeds;

  const totalPortfolioVal = catalog.reduce((sum, a) => {
    const pos = holdingsMap[a.symbol];
    if (!pos || pos.quantity <= 0) return sum;
    return sum + pos.quantity * getMarketQuote(a, nowMs, '5m', economyOverrides).price;
  }, 0);

  const availableBalance = isCrypto ? state.blackCash : state.whiteCash;
  const tradeHistory = state.transactions.filter((t) =>
    isCrypto
      ? t.kind === 'crypto_buy' || t.kind === 'crypto_sell'
      : t.kind === 'stock_buy' || t.kind === 'stock_sell',
  );
  const chartPositive = quote.change1mPct >= 0;
  const strokeHex = chartPositive ? '#34d399' : '#f87171';

  return (
    <div className="space-y-4">
      {/* Top Exchange Summary Banner */}
      <div className="be-glass rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#e5b85c]/12 border border-[#e5b85c]/35 flex items-center justify-center text-[#e5b85c]">
            {isCrypto ? <Coins size={20} /> : <LineChart size={20} />}
          </div>
          <div>
            <h2 className="font-[Outfit,sans-serif] text-xl font-semibold text-white">
              {isCrypto ? 'Cryptocurrency Market' : 'Equity Stock Exchange'}
            </h2>
            <p className="text-xs text-[#94a3b8]">
              {isCrypto
                ? 'Buy with Black Cash (BC) · Profitable exits return BC principal + net profit in White Cash (WC)'
                : 'Blue-chip equities & company shares traded exclusively in White Cash (WC)'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="be-clay-card rounded-lg px-3 py-2 flex items-center gap-1.5 text-[#e5b85c] font-mono tabular-nums">
            <Clock size={13} />
            <span>Tick: {secondsUntilTick}s</span>
          </div>
          <div className="be-clay-card rounded-lg px-3 py-2">
            <span className="text-[#94a3b8]">Portfolio: </span>
            <strong className="font-mono tabular-nums text-white">
              {formatCurrency(totalPortfolioVal, tradeCurrency)}
            </strong>
          </div>
          <div className="be-clay-card rounded-lg px-3 py-2">
            <span className="text-[#94a3b8]">{isCrypto ? 'BC: ' : 'WC: '}</span>
            <strong className="font-mono tabular-nums text-[#34d399]">
              {formatCurrency(availableBalance, tradeCurrency)}
            </strong>
          </div>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="be-clay-btn px-3.5 py-2 bg-[#161d2b] text-white font-semibold"
          >
            {showHistory ? 'Back to Charts' : `Trade History (${tradeHistory.length})`}
          </button>
        </div>
      </div>

      {showHistory ? (
        <div className="be-glass rounded-2xl p-5 space-y-2.5">
          <h3 className="text-sm font-semibold text-white">
            {isCrypto ? 'Crypto Trading History' : 'Stock Trading History'}
          </h3>
          {tradeHistory.length === 0 ? (
            <div className="text-xs text-[#64748b] py-6 text-center">No executions yet.</div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {tradeHistory.map((tx) => (
                <div
                  key={tx.id}
                  className="flex justify-between items-center py-3 text-xs gap-3"
                >
                  <div>
                    <div className="text-white font-medium">{tx.label}</div>
                    <div className="text-[11px] text-[#64748b]">
                      {new Date(tx.tsMs).toLocaleString()}
                    </div>
                  </div>
                  <span
                    className={`font-mono tabular-nums font-semibold shrink-0 ${
                      tx.amount >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                    }`}
                  >
                    {tx.amount >= 0 ? '+' : ''}
                    {formatCurrency(tx.amount, tx.currency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-4">
          {/* Asset Directory */}
          <div className="be-glass rounded-2xl p-2.5 space-y-1">
            {catalog.map((asset) => {
              const q = getMarketQuote(asset, nowMs, '5m', economyOverrides);
              const pos = holdingsMap[asset.symbol];
              const active = asset.symbol === activeDef.symbol;
              return (
                <button
                  key={asset.symbol}
                  type="button"
                  onClick={() => setSelectedSymbol(asset.symbol)}
                  className={`w-full text-left rounded-xl p-3 transition-colors flex items-center justify-between ${
                    active
                      ? 'be-glass-active'
                      : 'hover:bg-white/[0.03] border border-transparent'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-white">{asset.symbol}</span>
                      <span className="text-[10px] text-[#64748b]">Vol {q.volatilityPct}%</span>
                    </div>
                    <div className="text-xs text-[#94a3b8] truncate max-w-[145px]">
                      {asset.name}
                    </div>
                    {pos && pos.quantity > 0 && (
                      <div className="text-[10px] font-mono text-[#e5b85c] mt-0.5">
                        Held: {pos.quantity}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="font-mono tabular-nums text-xs font-semibold text-white">
                      {unitPrefix} {q.price.toLocaleString()}
                    </div>
                    <div
                      className={`font-mono tabular-nums text-[11px] flex items-center justify-end gap-0.5 ${
                        q.change1mPct >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                      }`}
                    >
                      {q.change1mPct >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                      {q.change1mPct >= 0 ? '+' : ''}
                      {q.change1mPct}% (1m)
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Chart & Order Execution */}
          <div className="be-glass rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono text-[#e5b85c] font-semibold">
                    {activeDef.sector}
                  </span>
                  <span className="text-white/20">·</span>
                  <span className="text-[#94a3b8] inline-flex items-center gap-1">
                    <Activity size={13} className="text-[#e5b85c]" />
                    {quote.marketEventLabel}
                  </span>
                </div>
                <h3 className="font-[Outfit,sans-serif] text-2xl font-bold text-white mt-1">
                  {activeDef.name} ({activeDef.symbol})
                </h3>
                <p className="text-xs text-[#94a3b8] mt-1">{activeDef.profile}</p>
              </div>
              <div className="text-right">
                <div className="font-mono tabular-nums text-2xl font-bold text-white">
                  {unitPrefix} {quote.price.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#94a3b8] font-mono tabular-nums">
                  Prev (1m): {unitPrefix} {quote.previousPrice.toLocaleString()} (
                  <span className={chartPositive ? 'text-[#34d399]' : 'text-[#f87171]'}>
                    {chartPositive ? '+' : ''}
                    {quote.change1mPct}%
                  </span>
                  )
                </div>
                <div className="text-[11px] text-[#64748b] font-mono tabular-nums">
                  24h H: {unitPrefix} {quote.high24h.toLocaleString()} · L: {unitPrefix}{' '}
                  {quote.low24h.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {CHART_RANGES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setMarketRange(r.id);
                      void actions.refreshMarketQuotes(r.id);
                    }}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      marketRange === r.id
                        ? 'be-gold-btn'
                        : 'bg-[#0b0f17] border border-white/[0.06] text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-[#64748b] font-mono">
                60s shared ticks · {(feeRate * 100).toFixed(1)}% order fee
              </span>
            </div>

            <div className="rounded-xl bg-[#090c12] border border-white/[0.08] p-3">
              <svg viewBox="0 0 560 160" className="w-full h-44 overflow-visible">
                <defs>
                  <linearGradient id={`beMarketArea-${mode}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeHex} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={strokeHex} stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {[36, 78, 120].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="560"
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 4"
                  />
                ))}
                {svgChart.area && (
                  <polygon
                    fill={`url(#beMarketArea-${mode})`}
                    points={svgChart.area}
                  />
                )}
                {svgChart.line && (
                  <polyline
                    fill="none"
                    stroke={strokeHex}
                    strokeWidth="2.25"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={svgChart.line}
                  />
                )}
              </svg>
            </div>

            {holding && holding.quantity > 0 && (
              <div className="be-clay-card rounded-xl p-3.5 grid grid-cols-3 divide-x divide-white/[0.08] text-xs">
                <div className="pr-2">
                  <div className="text-[#94a3b8]">Position</div>
                  <div className="font-mono tabular-nums font-semibold text-white">
                    {holding.quantity}
                  </div>
                </div>
                <div className="px-3">
                  <div className="text-[#94a3b8]">Avg Buy Cost</div>
                  <div className="font-mono tabular-nums font-semibold text-white">
                    {unitPrefix} {holdingAvgCost.toFixed(2)}
                  </div>
                </div>
                <div className="pl-3">
                  <div className="text-[#94a3b8]">Unrealized P&amp;L</div>
                  <div
                    className={`font-mono tabular-nums font-semibold ${
                      unrealizedPnl >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'
                    }`}
                  >
                    {unrealizedPnl >= 0 ? '+' : ''}
                    {unitPrefix} {unrealizedPnl.toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            {/* Fee & Settlement Preview */}
            <div className="be-clay-card rounded-xl p-3.5 text-xs space-y-1.5">
              <div className="flex flex-wrap justify-between gap-2 text-[#94a3b8]">
                <span>
                  Buy Total ({qty} {activeDef.symbol} + {(feeRate * 100).toFixed(1)}% fee)
                </span>
                <span className="font-mono tabular-nums font-semibold text-white">
                  {formatCurrency(totalBuyCost, tradeCurrency)}
                </span>
              </div>
              {holding && holding.quantity >= qty && qty > 0 && (
                <div className="flex flex-wrap justify-between gap-2 text-[#94a3b8] pt-1.5 border-t border-white/[0.08]">
                  <span>Estimated Sell Settlement</span>
                  {isCrypto ? (
                    <span className="font-mono tabular-nums font-semibold text-[#34d399]">
                      BC {projectedSellBcReturn.toLocaleString()}
                      {projectedSellWcProfit > 0
                        ? ` + WC ${projectedSellWcProfit.toLocaleString()} profit`
                        : ' (0 WC)'}
                    </span>
                  ) : (
                    <span className="font-mono tabular-nums font-semibold text-[#34d399]">
                      WC {projectedSellBcReturn.toLocaleString()}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_auto] gap-2.5 items-center pt-1">
              <input
                type="number"
                min={isCrypto ? 0.1 : 1}
                step={isCrypto ? 0.5 : 1}
                value={qtyInput}
                onChange={(e) => setQtyInput(e.target.value)}
                aria-label="Order quantity"
                className="min-h-[44px] rounded-xl bg-[#090c12] border border-white/[0.12] px-3.5 font-mono tabular-nums text-sm text-white focus:outline-none focus:border-[#e5b85c]"
              />
              <button
                type="button"
                disabled={actionBusy || qty <= 0 || availableBalance < totalBuyCost}
                onClick={() => void actions.executeMarketTrade(activeDef.symbol, 'buy', qty)}
                className="be-clay-btn be-gold-btn min-h-[44px] px-5 text-xs font-bold disabled:opacity-45 whitespace-nowrap"
              >
                Buy ({formatCurrency(totalBuyCost, tradeCurrency)})
              </button>
              <button
                type="button"
                disabled={actionBusy || qty <= 0 || !holding || holding.quantity < qty}
                onClick={() => void actions.executeMarketTrade(activeDef.symbol, 'sell', qty)}
                className="be-clay-btn min-h-[44px] px-5 bg-[#241318] border-[#f87171]/35 text-[#fca5a5] text-xs font-semibold disabled:opacity-45 whitespace-nowrap"
              >
                Sell
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
