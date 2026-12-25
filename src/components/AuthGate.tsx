import React, { useState } from 'react';
import { Lock, ShieldCheck, Users } from 'lucide-react';
import { HERO_IMAGE } from '../data/content';
import { getCopy } from '../i18n';
import type { Language } from '../types';
import { BrandMark, PWAInstallButton } from './BrandMark';

interface AuthGateProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onSignIn: () => Promise<void>;
  signingIn: boolean;
  error: string | null;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  language,
  onLanguageChange,
  onSignIn,
  signingIn,
  error,
}) => {
  const [heroFailed, setHeroFailed] = useState(false);
  const t = getCopy(language);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <BrandMark />
        <div className="flex items-center gap-3 shrink-0">
          <div className="inline-flex items-center p-0.5 rounded-xl bg-zinc-900 border border-zinc-800">
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium min-h-[34px] whitespace-nowrap cursor-pointer transition-colors ${
                language === 'en' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium min-h-[34px] whitespace-nowrap cursor-pointer transition-colors ${
                language === 'hi' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              हिंदी
            </button>
          </div>
          <div className="hidden sm:block">
            <PWAInstallButton language={language} />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 lg:py-14 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm font-medium ig-gradient-text tracking-wide">
              {t.auth.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              {t.auth.headline}
            </h1>
            <p className="text-base text-zinc-400 leading-relaxed max-w-xl">
              {t.auth.subhead}
            </p>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
              <button
                type="button"
                onClick={() => void onSignIn()}
                disabled={signingIn}
                className="inline-flex items-center justify-center gap-3 px-6 py-3.5 min-h-[48px] rounded-2xl ig-gradient text-sm font-semibold text-white shadow-lg shadow-pink-500/15 hover:opacity-95 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer whitespace-nowrap"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.4z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 22c2.8 0 5.1-.9 6.8-2.5l-3.2-2.5c-.9.6-2.1 1-3.6 1-2.8 0-5.1-1.9-6-4.4H2.7v2.6C4.4 19.6 7.9 22 12 22z"
                  />
                  <path
                    fill="currentColor"
                    d="M6 13.6c-.2-.6-.3-1.1-.3-1.6s.1-1 .3-1.6V7.8H2.7C2.2 9 2 10.5 2 12s.2 3 .7 4.2l3.3-2.6z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 6c1.5 0 2.9.5 4 1.6l3-3C17.1 2.9 14.8 2 12 2 7.9 2 4.4 4.4 2.7 7.8L6 10.4C6.9 7.9 9.2 6 12 6z"
                  />
                </svg>
                <span>{signingIn ? t.auth.signingIn : t.auth.cta}</span>
              </button>
              <div className="sm:hidden">
                <PWAInstallButton language={language} variant="subtle" />
              </div>
            </div>

            {error && (
              <p className="text-sm text-rose-400" role="alert">
                {error}
              </p>
            )}

            <div className="pt-4 border-t border-zinc-800/80 space-y-3 text-sm text-zinc-400">
              <div className="flex items-center gap-3">
                <Lock className="w-4 h-4 text-pink-400 shrink-0" />
                <span>{t.auth.promise1}</span>
              </div>
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4 text-purple-400 shrink-0" />
                <span>{t.auth.promise2}</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-zinc-300 shrink-0" />
                <span>{t.auth.promise3}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 min-h-[280px] lg:min-h-[460px]">
            {!heroFailed ? (
              <img
                src={HERO_IMAGE}
                alt="Creator studio desk with camera and pink-violet dusk lighting"
                referrerPolicy="no-referrer"
                onError={() => setHeroFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-pink-900/40 via-purple-900/30 to-zinc-950" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/35 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 space-y-1.5">
              <p className="text-xs text-zinc-300">
                Profiles · Reels · Captions · Tracker · Hindi & English
              </p>
              <p className="text-lg font-semibold text-white">
                {language === 'hi'
                  ? 'असली क्रिएटर्स के लिए साफ़, सुरक्षित और फ्री टूलकिट।'
                  : 'Built for creators who prefer authentic growth over shortcuts.'}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
