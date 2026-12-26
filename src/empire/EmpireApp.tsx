import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { DocumentViewerModal } from './components/DocumentViewerModal';
import { LoginScreen } from './components/LoginScreen';
import { PurchaseFlowModal } from './components/PurchaseFlowModal';
import { WhatsNewModal } from './components/WhatsNewModal';
import { DesktopGameShell } from './DesktopGameShell';
import { MobileGameShell } from './MobileGameShell';
import { useEmpireGame, useIsDesktop } from './useEmpireGame';

export const EmpireApp: React.FC = () => {
  const game = useEmpireGame();
  const isDesktop = useIsDesktop(960);

  if (!game.authReady) {
    return (
      <div className="min-h-[100dvh] w-full be-navy-canvas text-[#f3f5f8] flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 rounded-xl bg-[#161d2b] border border-[#e5b85c]/45 flex items-center justify-center font-[Outfit,sans-serif] text-sm font-bold text-[#e5b85c] mb-4">
          BE
        </div>
        <div className="font-[Outfit,sans-serif] text-lg font-semibold tracking-tight text-white">
          Business Empire — By Downfall
        </div>
        <div className="text-xs text-[#94a3b8] mt-1">Initializing account &amp; ledger…</div>
      </div>
    );
  }

  if (!game.state) {
    return (
      <LoginScreen
        onGuestLogin={game.loginGuest}
        onGoogleLogin={game.loginGoogle}
        busy={game.authBusy}
        error={game.authError}
      />
    );
  }

  return (
    <div className={game.state.reducedGlassMode ? 'be-lite' : ''}>
      {/* Offline / Reconnecting Banner */}
      {(!game.isOnline || game.reconnecting) && (
        <div
          role="status"
          className={`fixed top-2 left-1/2 -translate-x-1/2 z-[90] px-4 py-2 rounded-xl text-xs font-medium flex items-center gap-2 shadow-xl border ${
            !game.isOnline
              ? 'bg-[#261216] border-[#e05d5d]/40 text-[#fca5a5]'
              : 'bg-[#111f1a] border-[#34d399]/40 text-[#6ee7b7]'
          }`}
        >
          {!game.isOnline ? (
            <>
              <WifiOff size={14} />
              <span>Offline Mode — Local saves active</span>
            </>
          ) : (
            <>
              <RefreshCw size={14} className="animate-spin" />
              <span>Synchronizing ledger…</span>
            </>
          )}
        </div>
      )}

      {isDesktop ? <DesktopGameShell game={game} /> : <MobileGameShell game={game} />}

      {/* Universal Mandatory Checkout Flow (Purchase Agreement + Fingerprint Hold + Tap-to-Pay) */}
      <PurchaseFlowModal
        request={game.pendingPurchase}
        playerName={game.state.username}
        balances={{
          blackCash: game.state.blackCash,
          whiteCash: game.state.whiteCash,
          be: game.state.be,
        }}
        soundEnabled={game.state.soundEnabled}
        onExecute={game.executePendingPurchase}
        onRecordDeclined={game.recordDeclinedPurchase}
        onViewReceipt={(r) => game.setViewingReceipt(r)}
        onClose={() => game.setPendingPurchase(null)}
      />

      {/* Reopenable Digital Receipt / Official Ownership Deed Viewer */}
      <DocumentViewerModal
        receipt={game.viewingReceipt}
        onClose={() => game.setViewingReceipt(null)}
      />

      {/* What's New Launch Notes */}
      <WhatsNewModal
        open={game.whatsNewOpen}
        onClose={game.actions.markWhatsNewSeen}
      />
    </div>
  );
};

export default EmpireApp;
