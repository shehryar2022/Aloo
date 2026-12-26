import React from 'react';
import { Sparkles, X } from 'lucide-react';
import { WHATS_NEW_RELEASES } from '../config';

interface WhatsNewModalProps {
  open: boolean;
  onClose: () => void;
}

export const WhatsNewModal: React.FC<WhatsNewModalProps> = ({ open, onClose }) => {
  if (!open) return null;
  const latest = WHATS_NEW_RELEASES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="What's New"
    >
      <div className="be-glass w-full max-w-md rounded-3xl overflow-hidden text-[#f1f5f9]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-[#0c1018]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#e5b85c]/15 border border-[#e5b85c]/30 flex items-center justify-center text-[#e5b85c]">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#e5b85c] font-semibold">
                Version {latest.version}
              </div>
              <h3 className="font-[Outfit,sans-serif] text-base font-semibold text-white">
                {latest.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close What's New"
            className="w-9 h-9 rounded-xl bg-[#161d2b] hover:brightness-125 border border-white/[0.08] flex items-center justify-center text-[#94a3b8] hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-3 text-xs text-[#cbd5e1] leading-relaxed">
          <ul className="space-y-2.5 list-disc pl-4">
            {latest.notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>

        <div className="px-6 py-4 border-t border-white/[0.08] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="be-gold-btn px-5 py-2.5 font-bold text-sm"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
