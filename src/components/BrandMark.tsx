import React, { useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { BRAND_ICON_IMAGE } from '../data/content';
import { getCopy } from '../i18n';
import type { Language } from '../types';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const BrandMark: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0">
      <span className="w-8 h-8 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
        {!imgFailed ? (
          <img
            src={BRAND_ICON_IMAGE}
            alt="InstaBoost Pro"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="bm-grad" x1="4" y1="28" x2="28" y2="4">
                <stop offset="0%" stopColor="#EC4899" />
                <stop offset="100%" stopColor="#9333EA" />
              </linearGradient>
            </defs>
            <rect x="6" y="6" width="20" height="20" rx="6" stroke="url(#bm-grad)" strokeWidth="2.5" />
            <path d="M9 21C13 20 15 15 18 14C21 13 23 11 24 9" stroke="url(#bm-grad)" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        )}
      </span>
      {!compact && (
        <span className="font-display text-base font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
          InstaBoost Pro
        </span>
      )}
    </span>
  );
};

export const PWAInstallButton: React.FC<{ language: Language; variant?: 'primary' | 'subtle' }> = ({
  language,
  variant = 'subtle',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const t = getCopy(language);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          variant === 'primary'
            ? 'inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl ig-gradient text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] transition-transform'
            : 'inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-zinc-900 border border-zinc-700/80 text-xs font-medium text-zinc-100 hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer transition-colors'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{t.common.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-zinc-900 border border-zinc-700/80 text-xs font-medium text-zinc-100 hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{t.common.installApp}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
              <h3 className="text-lg font-semibold text-white">{t.common.iosInstallTitle}</h3>
              <p className="text-sm text-zinc-300 leading-relaxed">{t.common.iosInstallBody}</p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-zinc-800 text-sm font-medium text-white hover:bg-zinc-700 cursor-pointer transition-colors"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ language: Language }> = ({ language }) => {
  const isOnline = useOnlineStatus();
  const t = getCopy(language);

  if (isOnline) return null;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-medium text-amber-300 shadow-lg whitespace-nowrap">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{t.common.offline}</span>
    </div>
  );
};
