import React, { useMemo, useState } from 'react';
import {
  Ban,
  ExternalLink,
  Flag,
  Heart,
  Play,
  Plus,
  Search,
  Share2,
  Trash2,
} from 'lucide-react';
import { COVER_OPTIONS, NICHES } from '../data/content';
import { getCopy } from '../i18n';
import {
  VALIDATION,
  type CoverKey,
  type Language,
  type ReelPromotion,
  type UserAccount,
} from '../types';

interface ReelsTabProps {
  language: Language;
  account: UserAccount;
  reels: ReelPromotion[];
  likedReelIds: Set<string>;
  blockedUids: Set<string>;
  loading: boolean;
  onSubmitReel: (data: {
    title: string;
    caption: string;
    reelUrl: string;
    niche: string;
    coverKey: CoverKey;
  }) => Promise<void>;
  onDeleteReel: (reelId: string) => Promise<void>;
  onToggleLike: (reel: ReelPromotion) => Promise<void>;
  onBlockUser: (uid: string, handle: string) => Promise<void>;
  onOpenReport: (targetId: string, targetHandle: string) => void;
  onToast: (msg: string) => void;
}

export const ReelsTab: React.FC<ReelsTabProps> = ({
  language,
  account,
  reels,
  likedReelIds,
  blockedUids,
  loading,
  onSubmitReel,
  onDeleteReel,
  onToggleLike,
  onBlockUser,
  onOpenReport,
  onToast,
}) => {
  const t = getCopy(language);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [reelUrl, setReelUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [niche, setNiche] = useState(account.niche || NICHES[0]);
  const [coverKey, setCoverKey] = useState<CoverKey>('travel');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  const visibleReels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reels.filter((r) => {
      if (blockedUids.has(r.ownerId)) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.instagramHandle.toLowerCase().includes(q) ||
        r.niche.toLowerCase().includes(q) ||
        r.caption.toLowerCase().includes(q)
      );
    });
  }, [reels, blockedUids, search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account.instagramHandle) {
      setFormError(t.reels.missingHandle);
      return;
    }
    const cleanUrl = reelUrl.trim();
    if (!VALIDATION.reelUrlRegex.test(cleanUrl)) {
      setFormError(t.reels.invalidUrl);
      return;
    }
    if (!title.trim()) {
      setFormError(t.reels.titleLabel);
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await onSubmitReel({
        title: title.trim().slice(0, VALIDATION.maxReelTitle),
        caption: caption.trim().slice(0, VALIDATION.maxReelCaption),
        reelUrl: cleanUrl.slice(0, VALIDATION.maxReelUrl),
        niche,
        coverKey,
      });
      setTitle('');
      setReelUrl('');
      setCaption('');
      setShowForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleShare = async (reel: ReelPromotion) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: reel.title,
          text: `${reel.title} — @${reel.instagramHandle}`,
          url: reel.reelUrl,
        });
      } else {
        await navigator.clipboard.writeText(reel.reelUrl);
        onToast(t.reels.copied);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(reel.reelUrl);
        onToast(t.reels.copied);
      } catch {
        // Ignore clipboard errors in restricted frames
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t.reels.title}
          </h1>
          <p className="text-sm text-zinc-400 max-w-2xl">{t.reels.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl ig-gradient text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] transition-transform"
        >
          <Plus className="w-4 h-4" />
          <span>{t.reels.submitCta}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="rounded-3xl bg-zinc-900/90 border border-zinc-800 p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-white">{t.reels.formTitle}</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="reel-title" className="block text-xs font-medium text-zinc-300">
                {t.reels.titleLabel}
              </label>
              <input
                id="reel-title"
                type="text"
                maxLength={VALIDATION.maxReelTitle}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.reels.titlePlaceholder}
                className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reel-niche" className="block text-xs font-medium text-zinc-300">
                {t.reels.nicheLabel}
              </label>
              <select
                id="reel-niche"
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
            <label htmlFor="reel-url" className="block text-xs font-medium text-zinc-300">
              {t.reels.urlLabel}
            </label>
            <input
              id="reel-url"
              type="url"
              maxLength={VALIDATION.maxReelUrl}
              value={reelUrl}
              onChange={(e) => setReelUrl(e.target.value)}
              placeholder={t.reels.urlPlaceholder}
              className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reel-caption" className="block text-xs font-medium text-zinc-300">
              {t.reels.captionLabel}
            </label>
            <textarea
              id="reel-caption"
              rows={2}
              maxLength={VALIDATION.maxReelCaption}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={t.reels.captionPlaceholder}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-zinc-300">{t.reels.coverLabel}</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {COVER_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setCoverKey(opt.key)}
                  className={`relative h-16 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                    coverKey === opt.key ? 'border-pink-500' : 'border-zinc-800 opacity-75 hover:opacity-100'
                  }`}
                  aria-label={opt.label}
                >
                  {opt.image ? (
                    <img
                      src={opt.image}
                      alt={opt.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${opt.gradient}`} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {formError && (
            <p className="text-xs text-rose-400" role="alert">
              {formError}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 min-h-[44px] rounded-xl ig-gradient text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {submitting ? t.common.loading : t.reels.submitBtn}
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

      <div className="relative">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.reels.searchPlaceholder}
          className="w-full min-h-[44px] rounded-xl bg-zinc-900 border border-zinc-800 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
        />
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-zinc-400">{t.common.loading}</div>
      ) : visibleReels.length === 0 ? (
        <div className="rounded-3xl bg-zinc-900/50 border border-zinc-800/80 p-10 text-center space-y-3">
          <h3 className="text-lg font-semibold text-white">{t.reels.emptyTitle}</h3>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">{t.reels.emptyBody}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleReels.map((reel) => {
            const cover = COVER_OPTIONS.find((c) => c.key === reel.coverKey) ?? COVER_OPTIONS[0];
            const liked = likedReelIds.has(reel.id);
            const isOwner = reel.ownerId === account.uid;
            const imgFailed = failedImages.has(reel.id);

            return (
              <article
                key={reel.id}
                className="rounded-3xl overflow-hidden bg-zinc-900/80 border border-zinc-800/80 flex flex-col"
              >
                <a
                  href={reel.reelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative aspect-[4/5] block overflow-hidden bg-zinc-950 group"
                >
                  {cover.image && !imgFailed ? (
                    <img
                      src={cover.image}
                      alt={reel.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => new Set(prev).add(reel.id))
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${
                        cover.gradient ?? 'from-pink-700/60 via-purple-900/60 to-zinc-950'
                      }`}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/15" />

                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </span>

                  <div className="absolute bottom-4 left-4 right-4 space-y-1">
                    <p className="text-xs text-zinc-200">
                      @{reel.instagramHandle} · {reel.niche}
                    </p>
                    <h3 className="text-base font-semibold text-white line-clamp-2">{reel.title}</h3>
                  </div>
                </a>

                <div className="p-4 flex flex-col gap-3 flex-1">
                  {reel.caption && (
                    <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">
                      {reel.caption}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800/80 mt-auto">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void onToggleLike(reel)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                          liked
                            ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                            : 'bg-zinc-950 text-zinc-300 border border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                        <span className="tabular-nums">{reel.likesCount}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleShare(reel)}
                        aria-label={t.reels.share}
                        className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>

                      <a
                        href={reel.reelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t.reels.openReel}
                        className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>

                    {isOwner ? (
                      <button
                        type="button"
                        onClick={() => void onDeleteReel(reel.id)}
                        aria-label={t.reels.delete}
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenReport(reel.id, reel.instagramHandle)}
                          aria-label={t.discover.report}
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-amber-400 hover:bg-zinc-800 cursor-pointer"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void onBlockUser(reel.ownerId, reel.instagramHandle)}
                          aria-label={t.discover.block}
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
