import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Car,
  CheckCircle2,
  FileCheck2,
  FileText,
  Home,
  ReceiptText,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { getPropertyImage, getVehicleImage } from '../../assetsMap';
import { PROPERTY_CATALOG, VEHICLE_CATALOG, formatCurrency } from '../../config';
import { findPropertyDef, findVehicleDef } from '../../engine';
import type { DigitalReceipt } from '../../types';
import type { EmpireGameController } from '../../useEmpireGame';

interface ViewProps {
  game: EmpireGameController;
  compact?: boolean;
}

/* ==================== E. PROPERTIES (OWNED + MARKETPLACE + NPC RENT + HISTORY) ==================== */
export const PropertiesView: React.FC<ViewProps> = ({ game }) => {
  const { state, actions, navigateTo } = game;
  const [tab, setTab] = useState<'owned' | 'market' | 'history'>(
    state && state.properties.length > 0 ? 'owned' : 'market',
  );
  if (!state) return null;

  const propertyHistory = state.transactions.filter(
    (t) => t.kind === 'property_buy' || t.kind === 'property_sell' || t.kind === 'property_rent',
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[Outfit,sans-serif] text-xl font-semibold text-white">
            Rental Properties
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Regular estates use Black Cash · Exclusive properties use BE · NPC tenants pay hourly White Cash rent
          </p>
        </div>
        <div className="inline-flex rounded-xl p-1 bg-[#0c1018] border border-white/[0.08]">
          {(['owned', 'market', 'history'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition ${
                tab === t ? 'be-gold-btn' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {t === 'owned'
                ? `Owned (${state.properties.length})`
                : t === 'market'
                  ? `Marketplace (${PROPERTY_CATALOG.length})`
                  : `History (${propertyHistory.length})`}
            </button>
          ))}
        </div>
      </div>

      {tab === 'owned' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.properties.length === 0 ? (
            <div className="be-glass rounded-2xl p-8 col-span-full text-center space-y-3">
              <Home size={32} className="mx-auto text-[#e5b85c]" />
              <div className="text-sm font-semibold text-white">No rental properties owned yet</div>
              <p className="text-xs text-[#94a3b8] max-w-md mx-auto">
                Acquire residential flats or executive towers using Black Cash or BE to collect recurring White Cash rent from NPC tenants.
              </p>
              <button
                type="button"
                onClick={() => setTab('market')}
                className="be-clay-btn be-gold-btn px-5 py-2.5 text-xs font-bold"
              >
                Explore Property Listings
              </button>
            </div>
          ) : (
            state.properties.map((p) => {
              const def = findPropertyDef(p.catalogId);
              if (!def) return null;
              return (
                <div key={p.id} className="be-glass rounded-2xl overflow-hidden flex flex-col">
                  <div className="h-40 relative overflow-hidden">
                    <img
                      src={getPropertyImage(def.imageKey)}
                      alt={def.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-[#090c12]/35 to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-[#cbd5e1]">{def.district}</div>
                        <span className="text-sm font-semibold text-white">{def.name}</span>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-md border ${
                          p.occupied
                            ? 'bg-[#0b1f18]/90 border-[#34d399]/35 text-[#34d399]'
                            : 'bg-[#261116]/90 border-[#f87171]/35 text-[#fca5a5]'
                        }`}
                      >
                        {p.occupied ? `Tenant: ${p.tenantName || 'NPC'}` : 'Vacant'}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-3 text-xs">
                    <div className="grid grid-cols-3 gap-2">
                      <div className="be-clay-card rounded-xl p-2.5">
                        <div className="text-[10px] text-[#64748b]">Ready Rent</div>
                        <div className="font-mono tabular-nums font-bold text-[#34d399]">
                          {formatCurrency(p.pendingRentWhiteCash, 'whiteCash')}
                        </div>
                      </div>
                      <div className="be-clay-card rounded-xl p-2.5">
                        <div className="text-[10px] text-[#64748b]">Maintenance</div>
                        <div className="font-mono tabular-nums font-bold text-[#f87171]">
                          -{formatCurrency(def.maintenancePerHourWhiteCash, 'whiteCash')}/h
                        </div>
                      </div>
                      <div className="be-clay-card rounded-xl p-2.5">
                        <div className="text-[10px] text-[#64748b]">Lifetime Rent</div>
                        <div className="font-mono tabular-nums font-bold text-white">
                          {formatCurrency(p.lifetimeRentWhiteCash, 'whiteCash')}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={p.pendingRentWhiteCash <= 0}
                        onClick={() => void actions.claimPropertyRent(p.id)}
                        className="be-clay-btn be-gold-btn flex-1 min-h-[42px] font-bold disabled:opacity-45"
                      >
                        Collect Rent
                      </button>
                      <button
                        type="button"
                        onClick={() => actions.openDocument(p.ownershipDocId || p.id)}
                        className="be-clay-btn px-3.5 min-h-[42px] bg-[#161d2b] border border-white/[0.08] text-[#e5b85c] inline-flex items-center gap-1.5"
                        title="Open Ownership Deed in Documents"
                      >
                        <FileCheck2 size={15} />
                        <span>Deed</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void actions.sellProperty(p.id)}
                        className="be-clay-btn px-3.5 min-h-[42px] bg-[#261116] border-[#f87171]/35 text-[#fca5a5] font-semibold"
                      >
                        Sell
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'market' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTY_CATALOG.map((def) => (
            <div key={def.id} className="be-glass rounded-2xl overflow-hidden flex flex-col justify-between">
              <div className="h-44 relative">
                <img
                  src={getPropertyImage(def.imageKey)}
                  alt={def.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-[#090c12]/30 to-transparent" />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#090c12]/85 border border-white/[0.12] text-[11px] font-semibold text-[#e5b85c] uppercase">
                  {def.tier}
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="text-[11px] text-[#cbd5e1]">{def.district} · {def.category}</div>
                  <h3 className="font-[Outfit,sans-serif] text-base font-semibold text-white">
                    {def.name}
                  </h3>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <p className="text-xs text-[#94a3b8] leading-relaxed">{def.description}</p>
                <div className="be-clay-card rounded-xl p-3 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Hourly NPC Rent</span>
                    <span className="font-mono tabular-nums text-[#34d399]">
                      {formatCurrency(def.hourlyRentWhiteCash, 'whiteCash')}/h
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Hourly Maintenance</span>
                    <span className="font-mono tabular-nums text-[#f87171]">
                      -{formatCurrency(def.maintenancePerHourWhiteCash, 'whiteCash')}/h
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94a3b8]">Avg Occupancy</span>
                    <span className="font-mono tabular-nums text-white">
                      {Math.round(def.baseOccupancyRate * 100)}%
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="font-mono tabular-nums text-base font-bold text-white">
                    {formatCurrency(def.purchasePrice, def.currency)}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      actions.requestPurchase({
                        action: 'property_buy',
                        itemId: def.id,
                        itemName: def.name,
                        itemCategory: `Property · ${def.category}`,
                        itemDescription: `${def.district} — NPC Rent: ${formatCurrency(def.hourlyRentWhiteCash, 'whiteCash')}/h`,
                        currency: def.currency,
                        amount: def.purchasePrice,
                        payload: { catalogId: def.id },
                      })
                    }
                    className="be-clay-btn be-gold-btn min-h-[42px] px-4 text-xs font-bold whitespace-nowrap"
                  >
                    Buy Property
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div className="be-glass rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold text-white">Real Estate Transaction Log</h3>
            <button
              type="button"
              onClick={() => navigateTo('records', 'documents')}
              className="text-xs text-[#e5b85c] hover:text-white transition"
            >
              Open Property Deeds →
            </button>
          </div>
          {propertyHistory.length === 0 ? (
            <div className="text-xs text-[#64748b] py-6 text-center">No property history yet.</div>
          ) : (
            propertyHistory.map((tx) => (
              <div
                key={tx.id}
                className="flex justify-between items-center rounded-xl bg-[#0c1018] border border-white/[0.08] px-4 py-3 text-xs"
              >
                <div>
                  <div className="text-white font-medium">{tx.label}</div>
                  <div className="text-[11px] text-[#64748b]">{new Date(tx.tsMs).toLocaleString()}</div>
                </div>
                <span className={`font-mono tabular-nums font-semibold ${tx.amount >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'}`}>
                  {tx.amount >= 0 ? '+' : ''}
                  {formatCurrency(tx.amount, tx.currency)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

/* ==================== I. DEALERSHIP (VEHICLE MARKETPLACE ONLY) ==================== */
export const DealershipView: React.FC<ViewProps> = ({ game }) => {
  const { state, actions, navigateTo } = game;
  const [cat, setCat] = useState<'all' | 'cars' | 'bikes' | 'airplanes'>('all');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(VEHICLE_CATALOG[0].id);
  if (!state) return null;

  const filtered = VEHICLE_CATALOG.filter((v) => cat === 'all' || v.category === cat);
  const previewVehicle =
    filtered.find((v) => v.id === selectedVehicleId) || filtered[0] || VEHICLE_CATALOG[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[Outfit,sans-serif] text-xl font-semibold text-white">
            Vehicle Dealership
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Cars, Motorcycles &amp; Private Aviation · Standard &amp; Luxury Fleet (BC), Exclusive Fleet (BE)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl p-1 bg-[#0c1018] border border-white/[0.08]">
            {(['all', 'cars', 'bikes', 'airplanes'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition ${
                  cat === c ? 'be-gold-btn' : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => navigateTo('vehicles', 'garage')}
            className="be-clay-btn px-3.5 py-2 bg-[#161d2b] border border-white/[0.08] text-xs font-semibold text-white whitespace-nowrap"
          >
            My Garage ({state.vehicles.length})
          </button>
        </div>
      </div>

      {/* Featured Vehicle Showroom Split */}
      <div className="be-glass rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] items-stretch">
        <div className="relative min-h-[220px] lg:min-h-[270px]">
          <img
            src={getVehicleImage(previewVehicle.imageKey)}
            alt={previewVehicle.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-transparent to-black/25" />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#090c12]/85 border border-white/[0.12] text-[11px] font-semibold text-[#e5b85c] uppercase">
            {previewVehicle.tier} · {previewVehicle.category}
          </div>
        </div>
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="text-xs text-[#94a3b8]">{previewVehicle.brand}</div>
            <h3 className="font-[Outfit,sans-serif] text-2xl font-bold text-white mt-0.5">
              {previewVehicle.name}
            </h3>
            <p className="text-xs text-[#cbd5e1] mt-2">{previewVehicle.specs}</p>
            <div className="mt-4 be-clay-card rounded-xl p-3.5 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#94a3b8]">Hourly Upkeep</span>
                <span className="font-mono tabular-nums text-[#f87171]">
                  -{formatCurrency(previewVehicle.upkeepPerHourWhiteCash, 'whiteCash')}/h
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94a3b8]">Estimated Resale Factor</span>
                <span className="font-mono tabular-nums text-white">
                  {Math.round(previewVehicle.resaleRate * 100)}% of purchase price
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
            <div>
              <div className="text-[10px] uppercase text-[#64748b]">Showroom Price</div>
              <div className="font-mono tabular-nums text-xl font-bold text-white">
                {formatCurrency(previewVehicle.purchasePrice, previewVehicle.currency)}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                actions.requestPurchase({
                  action: 'vehicle_buy',
                  itemId: previewVehicle.id,
                  itemName: previewVehicle.name,
                  itemCategory: `Vehicle · ${previewVehicle.category}`,
                  itemDescription: `${previewVehicle.brand} — ${previewVehicle.specs}`,
                  currency: previewVehicle.currency,
                  amount: previewVehicle.purchasePrice,
                  payload: { catalogId: previewVehicle.id },
                })
              }
              className="be-clay-btn be-gold-btn min-h-[46px] px-5 text-xs font-bold whitespace-nowrap"
            >
              Sign Purchase Agreement
            </button>
          </div>
        </div>
      </div>

      {/* Dealership Showroom Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((v) => {
          const active = v.id === previewVehicle.id;
          return (
            <div
              key={v.id}
              onClick={() => setSelectedVehicleId(v.id)}
              className={`rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer transition ${
                active ? 'be-glass be-glass-active' : 'be-glass hover:border-white/25'
              }`}
            >
              <div className="h-40 relative">
                <img
                  src={getVehicleImage(v.imageKey)}
                  alt={v.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-transparent to-black/25" />
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="text-[11px] text-[#cbd5e1]">{v.brand} · {v.tier}</div>
                  <h4 className="font-[Outfit,sans-serif] text-base font-semibold text-white">
                    {v.name}
                  </h4>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="font-mono tabular-nums text-sm font-bold text-white">
                  {formatCurrency(v.purchasePrice, v.currency)}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    actions.requestPurchase({
                      action: 'vehicle_buy',
                      itemId: v.id,
                      itemName: v.name,
                      itemCategory: `Vehicle · ${v.category}`,
                      itemDescription: `${v.brand} — ${v.specs}`,
                      currency: v.currency,
                      amount: v.purchasePrice,
                      payload: { catalogId: v.id },
                    });
                  }}
                  className="be-clay-btn be-gold-btn min-h-[38px] px-3.5 text-xs font-bold whitespace-nowrap"
                >
                  Purchase Title
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== J. GARAGE (OWNED VEHICLES + REGISTRATION DOCS + RESALE) ==================== */
export const GarageView: React.FC<ViewProps> = ({ game }) => {
  const { state, actions, navigateTo } = game;
  if (!state) return null;

  const vehicleHistory = state.transactions.filter(
    (t) => t.kind === 'vehicle_buy' || t.kind === 'vehicle_sell',
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[Outfit,sans-serif] text-xl font-semibold text-white">
            Private Garage ({state.vehicles.length})
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Inspect owned cars, motorcycles, and aircraft · View official registration documents or resell
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('vehicles', 'dealership')}
          className="be-clay-btn be-gold-btn min-h-[40px] px-4 text-xs font-bold inline-flex items-center gap-1.5"
        >
          <span>Visit Dealership</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {state.vehicles.length === 0 ? (
        <div className="be-glass rounded-2xl p-8 text-center space-y-3">
          <Car size={34} className="mx-auto text-[#e5b85c]" />
          <div className="text-sm font-semibold text-white">Your garage is empty</div>
          <p className="text-xs text-[#94a3b8] max-w-md mx-auto">
            Browse cars, motorcycles, and private jets inside the Dealership section to register your first vehicle.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('vehicles', 'dealership')}
            className="be-clay-btn be-gold-btn px-5 py-2.5 text-xs font-bold"
          >
            Open Dealership
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.vehicles.map((owned) => {
            const def = findVehicleDef(owned.catalogId);
            if (!def) return null;
            const estResale = Math.floor(owned.purchasePrice * def.resaleRate);
            return (
              <div key={owned.id} className="be-glass rounded-2xl overflow-hidden flex flex-col">
                <div className="h-44 relative">
                  <img
                    src={getVehicleImage(def.imageKey)}
                    alt={def.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090c12] via-transparent to-black/25" />
                  <div className="absolute bottom-3 left-4 right-4 flex justify-between items-center">
                    <div>
                      <div className="text-[11px] text-[#cbd5e1]">{def.brand}</div>
                      <span className="text-base font-semibold text-white">{def.name}</span>
                    </div>
                    <span className="text-xs font-mono text-[#34d399] inline-flex items-center gap-1">
                      <Wrench size={12} /> {owned.conditionPct}% Condition
                    </span>
                  </div>
                </div>
                <div className="p-4 space-y-3 text-xs">
                  <div className="text-[#94a3b8]">{def.specs}</div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="be-clay-card rounded-xl p-2.5">
                      <div className="text-[10px] text-[#64748b]">Original Paid</div>
                      <div className="font-mono tabular-nums text-white font-semibold">
                        {formatCurrency(owned.purchasePrice, owned.purchaseCurrency)}
                      </div>
                    </div>
                    <div className="be-clay-card rounded-xl p-2.5">
                      <div className="text-[10px] text-[#64748b]">Upkeep / hr</div>
                      <div className="font-mono tabular-nums text-[#f87171] font-semibold">
                        -{formatCurrency(def.upkeepPerHourWhiteCash, 'whiteCash')}
                      </div>
                    </div>
                    <div className="be-clay-card rounded-xl p-2.5">
                      <div className="text-[10px] text-[#64748b]">Resale Value</div>
                      <div className="font-mono tabular-nums text-[#e5b85c] font-semibold">
                        {formatCurrency(estResale, owned.purchaseCurrency)}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => actions.openDocument(owned.ownershipDocId || owned.id)}
                      className="be-clay-btn flex-1 min-h-[42px] bg-[#161d2b] border border-white/[0.08] text-white font-semibold flex items-center justify-center gap-1.5"
                    >
                      <FileCheck2 size={15} className="text-[#e5b85c]" />
                      <span>Registration Document</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void actions.sellVehicle(owned.id)}
                      className="be-clay-btn flex-1 min-h-[42px] bg-[#261116] border-[#f87171]/35 text-[#fca5a5] font-semibold"
                    >
                      Resell Vehicle
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Vehicle History */}
      {vehicleHistory.length > 0 && (
        <div className="be-glass rounded-2xl p-5 space-y-2">
          <h3 className="text-sm font-semibold text-white">Vehicle Registry History</h3>
          {vehicleHistory.slice(0, 10).map((tx) => (
            <div
              key={tx.id}
              className="flex justify-between rounded-xl bg-[#0c1018] border border-white/[0.08] px-3.5 py-2.5 text-xs"
            >
              <span className="text-[#cbd5e1]">{tx.label}</span>
              <span className={`font-mono tabular-nums ${tx.amount >= 0 ? 'text-[#34d399]' : 'text-[#f87171]'}`}>
                {tx.amount >= 0 ? '+' : ''}
                {formatCurrency(tx.amount, tx.currency)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ==================== L. PURCHASE HISTORY (FINANCIAL AUDIT LOG ONLY) ==================== */
export const PurchaseHistoryView: React.FC<ViewProps> = ({ game }) => {
  const { state, actions } = game;
  const [filter, setFilter] = useState<'all' | 'approved' | 'failed'>('all');
  const [selectedTxId, setSelectedTxId] = useState<string | null>(
    state?.receipts[0]?.txId || null,
  );
  if (!state) return null;

  const list = state.receipts.filter((r) => filter === 'all' || r.status === filter);
  const selected = list.find((r) => r.txId === selectedTxId) || list[0] || null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[Outfit,sans-serif] text-xl font-semibold text-white">
            Purchase History
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Authoritative log of approved and declined checkout settlements with transaction references
          </p>
        </div>
        <div className="inline-flex rounded-xl p-1 bg-[#0c1018] border border-white/[0.08]">
          {(['all', 'approved', 'failed'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                filter === f ? 'be-gold-btn' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {f === 'all' ? 'All Purchases' : f === 'approved' ? 'Successful' : 'Failed'}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="be-glass rounded-2xl p-8 text-center space-y-2">
          <ReceiptText size={32} className="mx-auto text-[#e5b85c]" />
          <div className="text-sm font-semibold text-white">No purchase settlements recorded</div>
          <p className="text-xs text-[#94a3b8]">
            Every purchase agreement and Tap-to-Pay settlement (approved or declined) appears here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-4 items-start">
          <div className="space-y-2.5">
            {list.map((r) => {
              const active = selected?.txId === r.txId;
              return (
                <button
                  key={r.txId}
                  type="button"
                  onClick={() => setSelectedTxId(r.txId)}
                  className={`w-full text-left rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 transition ${
                    active ? 'be-glass be-glass-active' : 'be-glass hover:border-white/25'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span
                        className={`font-semibold ${
                          r.status === 'approved' ? 'text-[#34d399]' : 'text-[#f87171]'
                        }`}
                      >
                        {r.status === 'approved' ? 'APPROVED' : 'FAILED'}
                      </span>
                      <span className="text-[#475569]">·</span>
                      <span className="font-mono text-[#94a3b8]">{r.txId}</span>
                    </div>
                    <div className="text-sm font-semibold text-white mt-0.5 truncate">{r.itemName}</div>
                    <div className="text-xs text-[#94a3b8]">
                      {r.itemCategory} · {new Date(r.tsMs).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-sm font-bold text-[#e5b85c]">
                    {formatCurrency(r.total, r.currency)}
                  </div>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="be-glass rounded-2xl p-5 space-y-4 sticky top-20">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <div className="text-[11px] text-[#94a3b8]">Transaction Reference</div>
                  <div className="font-mono text-sm font-semibold text-white break-all">{selected.txId}</div>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${
                    selected.status === 'approved'
                      ? 'bg-[#0b1f18] text-[#34d399]'
                      : 'bg-[#261116] text-[#fca5a5]'
                  }`}
                >
                  {selected.status === 'approved' ? 'Settled' : 'Declined'}
                </span>
              </div>

              <div className="be-clay-card rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between text-[#94a3b8]">
                  <span>Item</span>
                  <span className="text-white font-semibold text-right">{selected.itemName}</span>
                </div>
                <div className="flex justify-between text-[#94a3b8]">
                  <span>Base Price</span>
                  <span className="font-mono tabular-nums text-white">{formatCurrency(selected.amount, selected.currency)}</span>
                </div>
                <div className="flex justify-between text-[#94a3b8]">
                  <span>Tax & Fees</span>
                  <span className="font-mono tabular-nums text-white">{formatCurrency(selected.tax + selected.fees, selected.currency)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#e5b85c] pt-2 border-t border-white/[0.08]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">{formatCurrency(selected.total, selected.currency)}</span>
                </div>
              </div>

              {selected.failureReason && (
                <div className="rounded-xl bg-[#261116] border border-[#f87171]/35 px-3.5 py-2.5 text-xs text-[#fca5a5]">
                  Decline Reason: {selected.failureReason} (Zero funds deducted)
                </div>
              )}

              <button
                type="button"
                onClick={() => actions.openDocument(selected.docId || selected.txId)}
                className="be-clay-btn be-gold-btn w-full min-h-[42px] text-xs font-bold inline-flex items-center justify-center gap-2"
              >
                <FileText size={15} />
                <span>Open Official Record in Documents</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ==================== M. DOCUMENTS (OFFICIAL DEEDS, REGISTRATIONS, AGREEMENTS, RECEIPTS) ==================== */
type DocFilter = 'all' | 'business' | 'property' | 'vehicle' | 'receipts';

function classifyDoc(r: DigitalReceipt): DocFilter {
  const cat = r.itemCategory.toLowerCase();
  if (cat.includes('business')) return 'business';
  if (cat.includes('property') || cat.includes('real estate')) return 'property';
  if (cat.includes('vehicle')) return 'vehicle';
  return 'receipts';
}

export const DocumentsView: React.FC<ViewProps> = ({ game }) => {
  const { state, focusedDocKey, setFocusedDocKey } = game;
  const [filter, setFilter] = useState<DocFilter>('all');

  const docs = state?.receipts || [];
  const filtered = useMemo(
    () => docs.filter((d) => filter === 'all' || classifyDoc(d) === filter),
    [docs, filter],
  );

  if (!state) return null;

  const focused =
    docs.find(
      (d) =>
        focusedDocKey &&
        (d.docId === focusedDocKey || d.txId === focusedDocKey || d.ownershipRef === focusedDocKey),
    ) ||
    filtered[0] ||
    null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[Outfit,sans-serif] text-xl font-semibold text-white">
            Official Documents & Deeds
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Business Ownership Deeds, Property Deeds, Vehicle Registrations, Agreements & Digital Receipts
          </p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#0c1018] border border-white/[0.08]">
          {(
            [
              ['all', 'All Records'],
              ['business', 'Business Deeds'],
              ['property', 'Property Deeds'],
              ['vehicle', 'Vehicle Registrations'],
              ['receipts', 'Receipts'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setFilter(id);
                setFocusedDocKey(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                filter === id ? 'be-gold-btn' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="be-glass rounded-2xl p-8 text-center space-y-2">
          <FileCheck2 size={32} className="mx-auto text-[#e5b85c]" />
          <div className="text-sm font-semibold text-white">No documents in this category</div>
          <p className="text-xs text-[#94a3b8]">
            Official deeds and signed purchase agreements are filed here automatically after checkout.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-4 items-start">
          {/* Document Index */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filtered.map((doc) => {
              const active = focused?.txId === doc.txId;
              return (
                <button
                  key={doc.txId}
                  type="button"
                  onClick={() => setFocusedDocKey(doc.docId)}
                  className={`w-full text-left rounded-2xl p-3.5 transition ${
                    active ? 'be-glass be-glass-active' : 'be-glass hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-[#e5b85c]">{doc.docId}</span>
                    <span className={doc.status === 'approved' ? 'text-[#34d399]' : 'text-[#f87171]'}>
                      {doc.status === 'approved' ? 'VERIFIED DEED' : 'DECLINED'}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5 truncate">{doc.itemName}</div>
                  <div className="text-[11px] text-[#94a3b8] truncate">{doc.itemCategory}</div>
                </button>
              );
            })}
          </div>

          {/* Authentic Official Paper Document Viewer */}
          {focused && (
            <div className="rounded-2xl bg-[#f7f4ec] text-[#141a29] border-2 border-[#d4a84f] shadow-[0_18px_46px_rgba(2,8,24,0.65)] p-6 sm:p-8 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b-2 border-[#141a29]/15 pb-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.22em] font-bold text-[#9a6c0f]">
                    BUSINESS EMPIRE — BY DOWNFALL · OFFICIAL REGISTRY
                  </div>
                  <h3 className="font-[Outfit,sans-serif] text-xl font-bold text-[#0c1428] mt-1">
                    {focused.status === 'approved'
                      ? 'Certificate of Ownership & Receipt'
                      : 'Declined Settlement Record'}
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold ${
                    focused.status === 'approved'
                      ? 'bg-[#dcfce7] text-[#166534]'
                      : 'bg-[#fee2e2] text-[#991b1b]'
                  }`}
                >
                  {focused.status === 'approved' ? <CheckCircle2 size={14} /> : <ShieldAlert size={14} />}
                  {focused.status === 'approved' ? 'EXECUTED' : 'DECLINED'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="text-[#5d687e] uppercase text-[10px] font-semibold">Document ID</div>
                  <div className="font-mono font-bold text-[#0c1428]">{focused.docId}</div>
                </div>
                <div>
                  <div className="text-[#5d687e] uppercase text-[10px] font-semibold">Transaction Ref</div>
                  <div className="font-mono text-[#0c1428] break-all">{focused.txId}</div>
                </div>
                <div>
                  <div className="text-[#5d687e] uppercase text-[10px] font-semibold">Registered Owner</div>
                  <div className="font-semibold text-[#0c1428]">{focused.buyerName}</div>
                </div>
                <div>
                  <div className="text-[#5d687e] uppercase text-[10px] font-semibold">Timestamp</div>
                  <div className="text-[#0c1428]">{new Date(focused.tsMs).toLocaleString()}</div>
                </div>
              </div>

              <div className="rounded-xl bg-[#ede8da] border border-[#141a29]/12 p-4 space-y-2 text-xs">
                <div className="text-[11px] font-semibold text-[#7d5709] uppercase">
                  {focused.itemCategory}
                </div>
                <div className="text-base font-bold text-[#0c1428]">{focused.itemName}</div>
                <div className="text-[#3e4960]">{focused.itemDescription}</div>

                <div className="pt-2 border-t border-[#141a29]/12 space-y-1">
                  <div className="flex justify-between">
                    <span>Base Consideration</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {formatCurrency(focused.amount, focused.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax & Registry Fees</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {formatCurrency(focused.tax + focused.fees, focused.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold pt-1 border-t border-[#141a29]/15">
                    <span>Total Authorized</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(focused.total, focused.currency)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-xs text-[#3e4960] leading-relaxed border-t border-[#141a29]/12 pt-3">
                <strong className="text-[#0c1428]">Legal & Ownership Terms: </strong>
                {focused.termsSummary}
                {focused.ownershipRef ? ` (Asset Ref: ${focused.ownershipRef})` : ''}
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-[#5d687e]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#9a6c0f]">
                  <Sparkles size={14} /> Digital Seal · {focused.signatureStatus.replace(/_/g, ' ')}
                </span>
                <span className="font-mono">UID {focused.buyerUid.slice(0, 10)}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
