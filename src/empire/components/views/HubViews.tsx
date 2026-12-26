import React from 'react';
import {
  Award,
  Bitcoin,
  Briefcase,
  Car,
  FileText,
  HelpCircle,
  House,
  LineChart,
  ReceiptText,
  Settings,
  Sparkles,
  Store,
  Trophy,
  UserCheck,
} from 'lucide-react';
import type {
  EmpireAssetTab,
  HelpSupportTab,
  MarketsTab,
  ProfileTab,
  RecordsTab,
  VehiclesTab,
} from '../../types';
import type { EmpireGameController } from '../../useEmpireGame';
import {
  DealershipView,
  DocumentsView,
  GarageView,
  PropertiesView,
  PurchaseHistoryView,
} from './AssetViews';
import { BusinessesView } from './EmpireViews';
import { MarketView } from './MarketViews';
import {
  AchievementsView,
  LeaderboardView,
  ProfileView,
  SettingsView,
  SupportView,
  WhatsNewView,
} from './SocialViews';

interface HubProps {
  game: EmpireGameController;
  compact?: boolean;
}

export const EmpireHubView: React.FC<HubProps> = ({ game, compact }) => {
  const { state, empireAssetTab, setEmpireAssetTab } = game;
  if (!state) return null;

  const tabs: Array<{ id: EmpireAssetTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'businesses',
      label: `Businesses (${state.businesses.length}/10)`,
      icon: <Briefcase size={15} />,
    },
    {
      id: 'properties',
      label: `Properties (${state.properties.length})`,
      icon: <House size={15} />,
    },
  ];

  return (
    <div className="space-y-4">
      <div
        className={`bg-[#0c1018] border border-white/[0.08] rounded-xl p-1 gap-1 ${
          compact ? 'grid grid-cols-2 w-full' : 'inline-flex flex-wrap'
        }`}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setEmpireAssetTab(t.id)}
            className={`min-h-[44px] px-3 sm:px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              empireAssetTab === t.id
                ? 'be-gold-btn'
                : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {t.icon}
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      {empireAssetTab === 'businesses' ? (
        <BusinessesView game={game} compact={compact} />
      ) : (
        <PropertiesView game={game} compact={compact} />
      )}
    </div>
  );
};

export const MarketsHubView: React.FC<HubProps> = ({ game, compact }) => {
  const { marketsTab, setMarketsTab } = game;

  const tabs: Array<{ id: MarketsTab; label: string; icon: React.ReactNode }> = [
    { id: 'stocks', label: 'Stock Market (WC)', icon: <LineChart size={15} /> },
    { id: 'crypto', label: 'Crypto Market (BC → WC)', icon: <Bitcoin size={15} /> },
  ];

  return (
    <div className="space-y-4">
      <div
        className={`bg-[#0c1018] border border-white/[0.08] rounded-xl p-1 gap-1 ${
          compact ? 'grid grid-cols-2 w-full' : 'inline-flex flex-wrap'
        }`}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMarketsTab(t.id)}
            className={`min-h-[44px] px-2.5 sm:px-4 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              marketsTab === t.id
                ? 'be-gold-btn'
                : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {t.icon}
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      <MarketView game={game} mode={marketsTab === 'crypto' ? 'crypto' : 'stock'} />
    </div>
  );
};

export const VehiclesHubView: React.FC<HubProps> = ({ game, compact }) => {
  const { state, vehiclesTab, setVehiclesTab } = game;
  if (!state) return null;

  const tabs: Array<{ id: VehiclesTab; label: string; icon: React.ReactNode }> = [
    { id: 'dealership', label: 'Dealership', icon: <Store size={15} /> },
    { id: 'garage', label: `Garage (${state.vehicles.length})`, icon: <Car size={15} /> },
  ];

  return (
    <div className="space-y-4">
      <div
        className={`bg-[#0c1018] border border-white/[0.08] rounded-xl p-1 gap-1 ${
          compact ? 'grid grid-cols-2 w-full' : 'inline-flex flex-wrap'
        }`}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setVehiclesTab(t.id)}
            className={`min-h-[44px] px-3 sm:px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              vehiclesTab === t.id
                ? 'be-gold-btn'
                : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {t.icon}
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      {vehiclesTab === 'dealership' ? (
        <DealershipView game={game} compact={compact} />
      ) : (
        <GarageView game={game} compact={compact} />
      )}
    </div>
  );
};

export const RecordsHubView: React.FC<HubProps> = ({ game, compact }) => {
  const { state, recordsTab, setRecordsTab } = game;
  if (!state) return null;

  const tabs: Array<{ id: RecordsTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'purchases',
      label: `Purchases (${state.receipts.length})`,
      icon: <ReceiptText size={15} />,
    },
    {
      id: 'documents',
      label: 'Ownership Deeds',
      icon: <FileText size={15} />,
    },
  ];

  return (
    <div className="space-y-4">
      <div
        className={`bg-[#0c1018] border border-white/[0.08] rounded-xl p-1 gap-1 ${
          compact ? 'grid grid-cols-2 w-full' : 'inline-flex flex-wrap'
        }`}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setRecordsTab(t.id)}
            className={`min-h-[44px] px-3 sm:px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              recordsTab === t.id
                ? 'be-gold-btn'
                : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {t.icon}
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      {recordsTab === 'purchases' ? (
        <PurchaseHistoryView game={game} compact={compact} />
      ) : (
        <DocumentsView game={game} compact={compact} />
      )}
    </div>
  );
};

export const ProfileHubView: React.FC<HubProps> = ({ game, compact }) => {
  const { profileTab, setProfileTab } = game;

  const tabs: Array<{ id: ProfileTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Profile', icon: <UserCheck size={15} /> },
    { id: 'leaderboard', label: 'Leaderboard', icon: <Trophy size={15} /> },
    { id: 'achievements', label: 'Achievements', icon: <Award size={15} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={15} /> },
  ];

  return (
    <div className="space-y-4">
      <div
        className={`bg-[#0c1018] border border-white/[0.08] rounded-xl p-1 gap-1 ${
          compact ? 'grid grid-cols-2 w-full' : 'inline-flex flex-wrap'
        }`}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setProfileTab(t.id)}
            className={`min-h-[44px] px-3 sm:px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              profileTab === t.id
                ? 'be-gold-btn'
                : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {t.icon}
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      {profileTab === 'overview' && <ProfileView game={game} compact={compact} />}
      {profileTab === 'leaderboard' && <LeaderboardView game={game} compact={compact} />}
      {profileTab === 'achievements' && <AchievementsView game={game} compact={compact} />}
      {profileTab === 'settings' && <SettingsView game={game} compact={compact} />}
    </div>
  );
};

export const HelpSupportHubView: React.FC<HubProps> = ({ game, compact }) => {
  const { helpSupportTab, setHelpSupportTab } = game;

  const tabs: Array<{ id: HelpSupportTab; label: string; icon: React.ReactNode }> = [
    { id: 'whats_new', label: "What's New", icon: <Sparkles size={15} /> },
    { id: 'support', label: 'Support & Reports', icon: <HelpCircle size={15} /> },
  ];

  return (
    <div className="space-y-4">
      <div
        className={`bg-[#0c1018] border border-white/[0.08] rounded-xl p-1 gap-1 ${
          compact ? 'grid grid-cols-2 w-full' : 'inline-flex flex-wrap'
        }`}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setHelpSupportTab(t.id)}
            className={`min-h-[44px] px-3 sm:px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              helpSupportTab === t.id
                ? 'be-gold-btn'
                : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {t.icon}
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      {helpSupportTab === 'whats_new' ? (
        <WhatsNewView game={game} compact={compact} />
      ) : (
        <SupportView game={game} compact={compact} />
      )}
    </div>
  );
};
