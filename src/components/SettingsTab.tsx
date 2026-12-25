import React, { useState } from 'react';
import { HelpCircle, LogOut, Shield, Smartphone, Trash2 } from 'lucide-react';
import { NICHES } from '../data/content';
import { getCopy } from '../i18n';
import {
  cleanHandle,
  VALIDATION,
  type Language,
  type ModerationReport,
  type UserAccount,
  type UserBlock,
} from '../types';
import { PWAInstallButton } from './BrandMark';

interface SettingsTabProps {
  language: Language;
  account: UserAccount;
  blocks: UserBlock[];
  reports: ModerationReport[];
  onLanguageChange: (lang: Language) => Promise<void>;
  onUpdateAccount: (data: {
    displayName: string;
    instagramHandle: string;
    niche: string;
    bio: string;
  }) => Promise<void>;
  onUnblock: (blockedUid: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onDeleteAccount: () => Promise<string | null>;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  language,
  account,
  blocks,
  reports,
  onLanguageChange,
  onUpdateAccount,
  onUnblock,
  onSignOut,
  onDeleteAccount,
}) => {
  const t = getCopy(language);
  const [displayName, setDisplayName] = useState(account.displayName);
  const [handle, setHandle] = useState(account.instagramHandle);
  const [niche, setNiche] = useState(account.niche || NICHES[0]);
  const [bio, setBio] = useState(account.bio);
  const [saving, setSaving] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateAccount({
        displayName: (displayName.trim() || account.displayName).slice(0, VALIDATION.maxDisplayName),
        instagramHandle: cleanHandle(handle),
        niche,
        bio: bio.trim().slice(0, VALIDATION.maxBio),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    const err = await onDeleteAccount();
    setDeleting(false);
    if (err) {
      setDeleteError(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {t.settings.title}
        </h1>
        <p className="text-sm text-zinc-400">{t.settings.subtitle}</p>
      </div>

      {/* Language Switch */}
      <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-white">{t.settings.languageTitle}</h2>
          <p className="text-xs text-zinc-400">{t.settings.languageDesc}</p>
        </div>
        <div className="inline-flex p-1 rounded-xl bg-zinc-950 border border-zinc-800 shrink-0">
          <button
            type="button"
            onClick={() => void onLanguageChange('en')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              language === 'en' ? 'ig-gradient text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => void onLanguageChange('hi')}
            className={`px-4 py-2 min-h-[40px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              language === 'hi' ? 'ig-gradient text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            हिंदी
          </button>
        </div>
      </section>

      {/* Profile Editor */}
      <form
        onSubmit={(e) => void handleSave(e)}
        className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 sm:p-6 space-y-4"
      >
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold text-white">{t.settings.profileTitle}</h2>
          <p className="text-xs text-zinc-500">{account.email}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="set-name" className="block text-xs font-medium text-zinc-300">
              {t.settings.displayName}
            </label>
            <input
              id="set-name"
              type="text"
              maxLength={VALIDATION.maxDisplayName}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="set-handle" className="block text-xs font-medium text-zinc-300">
              {t.discover.handleLabel}
            </label>
            <input
              id="set-handle"
              type="text"
              maxLength={VALIDATION.maxHandle}
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder={t.discover.handlePlaceholder}
              className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="set-niche" className="block text-xs font-medium text-zinc-300">
              {t.discover.nicheLabel}
            </label>
            <select
              id="set-niche"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white focus:outline-none focus:border-pink-500"
            >
              {NICHES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="set-bio" className="block text-xs font-medium text-zinc-300">
            {t.discover.bioLabel}
          </label>
          <textarea
            id="set-bio"
            rows={2}
            maxLength={VALIDATION.maxBio}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-pink-500"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 min-h-[44px] rounded-xl ig-gradient text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
        >
          {saving ? t.common.loading : t.settings.saveProfile}
        </button>
      </form>

      {/* Moderation: Blocked Users & Reports */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 space-y-3">
          <h2 className="text-base font-semibold text-white">{t.settings.blockedTitle}</h2>
          {blocks.length === 0 ? (
            <p className="text-xs text-zinc-400">{t.settings.blockedEmpty}</p>
          ) : (
            <div className="divide-y divide-zinc-800/80">
              {blocks.map((b) => (
                <div key={b.blockedUid} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-sm text-zinc-200 truncate">@{b.blockedHandle || b.blockedUid}</span>
                  <button
                    type="button"
                    onClick={() => void onUnblock(b.blockedUid)}
                    className="px-3 py-1.5 min-h-[36px] rounded-lg bg-zinc-800 text-xs font-medium text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                  >
                    {t.settings.unblock}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 space-y-3">
          <h2 className="text-base font-semibold text-white">{t.settings.reportsTitle}</h2>
          {reports.length === 0 ? (
            <p className="text-xs text-zinc-400">{t.settings.reportsEmpty}</p>
          ) : (
            <div className="divide-y divide-zinc-800/80">
              {reports.map((rep) => (
                <div key={rep.id} className="py-2.5 space-y-0.5">
                  <p className="text-sm text-zinc-200">
                    @{rep.targetHandle} · {rep.reason}
                  </p>
                  <p className="text-xs text-zinc-500 capitalize">{rep.status}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Android APK / AAB Export Info */}
      <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-pink-400 shrink-0" />
            <h2 className="text-base font-semibold text-white">{t.settings.androidTitle}</h2>
          </div>
          <PWAInstallButton language={language} variant="primary" />
        </div>
        <p className="text-sm text-zinc-400 leading-relaxed">{t.settings.androidBody}</p>
        <ol className="space-y-2 text-xs text-zinc-300 list-decimal list-inside leading-relaxed">
          {t.settings.androidSteps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      </section>

      {/* Privacy Policy & Help */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 space-y-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-purple-400" />
            <h2 className="text-base font-semibold text-white">{t.settings.privacyTitle}</h2>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">{t.settings.privacyBody}</p>
        </section>

        <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 space-y-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-pink-400" />
            <h2 className="text-base font-semibold text-white">{t.settings.supportTitle}</h2>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">{t.settings.supportBody}</p>
        </section>
      </div>

      {/* Sign Out & Account Deletion */}
      <section className="rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-white">{t.settings.accountTitle}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-zinc-800 text-sm font-medium text-zinc-100 hover:bg-zinc-700 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.settings.signOut}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteError(null);
              setShowDeleteConfirm(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-rose-950/60 border border-rose-800/60 text-sm font-medium text-rose-300 hover:bg-rose-900/60 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.settings.deleteAccount}</span>
          </button>
        </div>
      </section>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-zinc-900 border border-zinc-800 p-6 space-y-4">
            <h3 className="text-lg font-semibold text-white">{t.settings.deleteConfirmTitle}</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">{t.settings.deleteConfirmBody}</p>
            {deleteError && (
              <p className="text-xs text-rose-400" role="alert">
                {deleteError}
              </p>
            )}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 min-h-[44px] rounded-xl bg-zinc-800 text-sm font-medium text-zinc-200 hover:bg-zinc-700 cursor-pointer"
              >
                {t.settings.cancel}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="flex-1 min-h-[44px] rounded-xl bg-rose-600 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60 cursor-pointer"
              >
                {deleting ? t.settings.deleting : t.settings.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
