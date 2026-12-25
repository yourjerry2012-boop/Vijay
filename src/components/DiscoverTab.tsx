import React, { useMemo, useState } from 'react';
import { Ban, ExternalLink, Flag, Heart, Search, UserCheck } from 'lucide-react';
import { NICHES } from '../data/content';
import { getCopy } from '../i18n';
import {
  VALIDATION,
  cleanHandle,
  type Language,
  type PublicProfile,
  type UserAccount,
} from '../types';

interface DiscoverTabProps {
  language: Language;
  account: UserAccount;
  profiles: PublicProfile[];
  likedProfileIds: Set<string>;
  blockedUids: Set<string>;
  loading: boolean;
  onSaveProfile: (data: {
    instagramHandle: string;
    niche: string;
    bio: string;
    isPublic: boolean;
  }) => Promise<void>;
  onToggleLike: (profile: PublicProfile) => Promise<void>;
  onBlockUser: (uid: string, handle: string) => Promise<void>;
  onOpenReport: (targetId: string, targetHandle: string) => void;
}

export const DiscoverTab: React.FC<DiscoverTabProps> = ({
  language,
  account,
  profiles,
  likedProfileIds,
  blockedUids,
  loading,
  onSaveProfile,
  onToggleLike,
  onBlockUser,
  onOpenReport,
}) => {
  const t = getCopy(language);
  const myListing = profiles.find((p) => p.uid === account.uid) ?? null;

  const [showForm, setShowForm] = useState(!account.instagramHandle);
  const [handle, setHandle] = useState(account.instagramHandle);
  const [niche, setNiche] = useState(account.niche || NICHES[0]);
  const [bio, setBio] = useState(account.bio);
  const [isPublic, setIsPublic] = useState(myListing ? myListing.isPublic : true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [nicheFilter, setNicheFilter] = useState<string>('ALL');

  const visibleProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (blockedUids.has(p.uid)) return false;
      if (nicheFilter !== 'ALL' && p.niche !== nicheFilter) return false;
      if (!q) return true;
      return (
        p.instagramHandle.toLowerCase().includes(q) ||
        p.displayName.toLowerCase().includes(q) ||
        p.niche.toLowerCase().includes(q) ||
        p.bio.toLowerCase().includes(q)
      );
    });
  }, [profiles, blockedUids, nicheFilter, search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = cleanHandle(handle);
    if (!cleaned || !VALIDATION.nonEmptyHandleRegex.test(cleaned)) {
      setFormError(t.discover.invalidHandle);
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      await onSaveProfile({
        instagramHandle: cleaned,
        niche,
        bio: bio.trim().slice(0, VALIDATION.maxBio),
        isPublic,
      });
      setHandle(cleaned);
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t.discover.title}
          </h1>
          <p className="text-sm text-zinc-400 max-w-2xl">{t.discover.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl ig-gradient text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] transition-transform"
        >
          <UserCheck className="w-4 h-4" />
          <span>{account.instagramHandle ? t.discover.editCta : t.discover.promoteCta}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-3xl bg-zinc-900/90 border border-zinc-800 p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-white">{t.discover.formTitle}</h2>
            <p className="text-xs text-zinc-400">{t.discover.handleHint}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="ig-handle" className="block text-xs font-medium text-zinc-300">
                {t.discover.handleLabel}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-zinc-500">@</span>
                <input
                  id="ig-handle"
                  type="text"
                  maxLength={32}
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder={t.discover.handlePlaceholder}
                  className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 pl-8 pr-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ig-niche" className="block text-xs font-medium text-zinc-300">
                {t.discover.nicheLabel}
              </label>
              <select
                id="ig-niche"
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
            <label htmlFor="ig-bio" className="block text-xs font-medium text-zinc-300">
              {t.discover.bioLabel}
            </label>
            <textarea
              id="ig-bio"
              rows={2}
              maxLength={VALIDATION.maxBio}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={t.discover.bioPlaceholder}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          <label className="flex items-center gap-3 text-sm text-zinc-300 cursor-pointer min-h-[40px]">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="w-4 h-4 accent-pink-500 rounded"
            />
            <span>{t.discover.publicToggle}</span>
          </label>

          {formError && (
            <p className="text-xs text-rose-400" role="alert">
              {formError}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 min-h-[44px] rounded-xl ig-gradient text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {saving ? t.discover.saving : t.discover.saveListing}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-zinc-800 text-sm font-medium text-zinc-200 hover:bg-zinc-700 cursor-pointer"
            >
              {t.common.cancel}
            </button>
          </div>
        </form>
      )}

      {/* Search & Niche Filter Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.discover.searchPlaceholder}
            className="w-full min-h-[44px] rounded-xl bg-zinc-900 border border-zinc-800 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setNicheFilter('ALL')}
            className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              nicheFilter === 'ALL'
                ? 'bg-zinc-100 text-zinc-950'
                : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            {t.discover.allNiches}
          </button>
          {NICHES.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNicheFilter(n)}
              className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                nicheFilter === n
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white'
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-400">{t.common.loading}</div>
      ) : visibleProfiles.length === 0 ? (
        <div className="rounded-3xl bg-zinc-900/50 border border-zinc-800/80 p-10 text-center space-y-3">
          <h3 className="text-lg font-semibold text-white">{t.discover.emptyTitle}</h3>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">{t.discover.emptyBody}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleProfiles.map((profile) => {
            const isSelf = profile.uid === account.uid;
            const liked = likedProfileIds.has(profile.uid);
            const initials = profile.displayName
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase();

            return (
              <article
                key={profile.uid}
                className="rounded-2xl bg-zinc-900/75 border border-zinc-800/80 p-5 flex flex-col gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl ig-gradient flex items-center justify-center text-sm font-bold text-white shrink-0">
                    {initials || 'IG'}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <h3 className="text-sm font-semibold text-white truncate">{profile.displayName}</h3>
                    <p className="text-xs text-zinc-400 truncate">
                      @{profile.instagramHandle} · {profile.niche}
                    </p>
                  </div>
                  <span className="text-xs text-zinc-400 tabular-nums shrink-0">
                    {profile.likesCount} {t.discover.like.toLowerCase()}
                  </span>
                </div>

                {profile.bio && (
                  <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3 flex-1">
                    {profile.bio}
                  </p>
                )}

                <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2 mt-auto">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void onToggleLike(profile)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                        liked
                          ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                          : 'bg-zinc-950 text-zinc-300 border border-zinc-800 hover:border-zinc-700'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                      <span>{liked ? t.discover.liked : t.discover.like}</span>
                    </button>

                    <a
                      href={`https://www.instagram.com/${encodeURIComponent(profile.instagramHandle)}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-medium text-zinc-200 hover:border-zinc-600 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="whitespace-nowrap">Instagram</span>
                    </a>
                  </div>

                  {!isSelf && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenReport(profile.uid, profile.instagramHandle)}
                        aria-label={`${t.discover.report} @${profile.instagramHandle}`}
                        title={t.discover.report}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-amber-400 hover:bg-zinc-800/80 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void onBlockUser(profile.uid, profile.instagramHandle)}
                        aria-label={`${t.discover.block} @${profile.instagramHandle}`}
                        title={t.discover.block}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-rose-400 hover:bg-zinc-800/80 cursor-pointer"
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="text-xs text-zinc-500">{t.discover.voluntaryNote}</p>
    </div>
  );
};
