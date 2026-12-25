import React, { useState } from 'react';
import { ArrowRight, Check, Clapperboard, Film, PenTool, UserPlus } from 'lucide-react';
import { DAILY_TASKS, GROWTH_TIPS, HERO_IMAGE } from '../data/content';
import { getCopy } from '../i18n';
import type { GrowthEntry, Language, NavTab, UserAccount } from '../types';

interface HomeTabProps {
  language: Language;
  account: UserAccount;
  completedTaskIds: Set<string>;
  growthEntries: GrowthEntry[];
  onToggleTask: (taskId: string, points: number) => Promise<void>;
  onNavigate: (tab: NavTab) => void;
  busyTaskId: string | null;
}

export const HomeTab: React.FC<HomeTabProps> = ({
  language,
  account,
  completedTaskIds,
  growthEntries,
  onToggleTask,
  onNavigate,
  busyTaskId,
}) => {
  const [heroFailed, setHeroFailed] = useState(false);
  const t = getCopy(language);

  const completedCount = DAILY_TASKS.filter((task) => completedTaskIds.has(task.id)).length;
  const totalTasks = DAILY_TASKS.length;
  const progress = totalTasks > 0 ? completedCount / totalTasks : 0;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const latestEntry =
    growthEntries.length > 0
      ? [...growthEntries].sort((a, b) => b.dateKey.localeCompare(a.dateKey))[0]
      : null;

  return (
    <div className="space-y-8">
      {/* Editorial Hero Card */}
      <section className="relative rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-900 min-h-[196px] flex items-end">
        {!heroFailed ? (
          <img
            src={HERO_IMAGE}
            alt="Creator desk atmosphere"
            referrerPolicy="no-referrer"
            onError={() => setHeroFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-pink-900/40 via-purple-900/30 to-zinc-950" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/65 to-zinc-950/20" />
        <div className="relative w-full p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs text-zinc-300">
              {account.instagramHandle ? `@${account.instagramHandle}` : account.displayName}
              {account.niche ? ` · ${account.niche}` : ''}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
              {t.home.welcomeBack}, {account.displayName.split(' ')[0]}
            </h1>
            <p className="text-sm text-zinc-300 leading-relaxed">{t.home.heroHint}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0 bg-zinc-950/75 backdrop-blur-md border border-zinc-800/80 rounded-2xl px-4 py-3">
            <svg width="64" height="64" viewBox="0 0 64 64" className="shrink-0 -rotate-90" aria-hidden="true">
              <defs>
                <linearGradient id="ring-ig" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#EC4899" />
                  <stop offset="100%" stopColor="#9333EA" />
                </linearGradient>
              </defs>
              <circle cx="32" cy="32" r={radius} fill="none" stroke="#27272a" strokeWidth="6" />
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke="url(#ring-ig)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="space-y-0.5">
              <p className="text-xl font-bold text-white tabular-nums">
                {completedCount}/{totalTasks}
              </p>
              <p className="text-xs text-zinc-400 whitespace-nowrap">{t.home.completedToday}</p>
            </div>
          </div>
        </div>
      </section>

      {!account.instagramHandle && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 p-4 sm:px-5">
          <p className="text-sm text-zinc-200">{t.home.setupHandleBanner}</p>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl ig-gradient text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.home.setupHandleCta}
          </button>
        </div>
      )}

      {/* 4-column Summary Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 sm:p-5 space-y-1">
          <p className="text-xs text-zinc-400">{t.home.inAppPoints}</p>
          <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">{account.points}</p>
        </div>
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 sm:p-5 space-y-1">
          <p className="text-xs text-zinc-400">{t.home.streak}</p>
          <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">{account.streakDays}</p>
        </div>
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 sm:p-5 space-y-1">
          <p className="text-xs text-zinc-400">{t.home.completedToday}</p>
          <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {completedCount}/{totalTasks}
          </p>
        </div>
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 sm:p-5 space-y-1">
          <p className="text-xs text-zinc-400">{t.home.latestFollowers}</p>
          <p className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {latestEntry ? latestEntry.followers.toLocaleString() : '—'}
          </p>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="flex items-center justify-between gap-3 p-4 min-h-[56px] rounded-2xl bg-zinc-900/70 border border-zinc-800/80 hover:border-pink-500/40 text-left transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-pink-500/15 text-pink-400 flex items-center justify-center shrink-0">
              <UserPlus className="w-4 h-4" />
            </span>
            <span className="text-sm font-medium text-white truncate">{t.home.submitProfile}</span>
          </span>
          <ArrowRight className="w-4 h-4 text-zinc-500 shrink-0 hidden sm:block" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reels')}
          className="flex items-center justify-between gap-3 p-4 min-h-[56px] rounded-2xl bg-zinc-900/70 border border-zinc-800/80 hover:border-purple-500/40 text-left transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center shrink-0">
              <Film className="w-4 h-4" />
            </span>
            <span className="text-sm font-medium text-white truncate">{t.home.shareReel}</span>
          </span>
          <ArrowRight className="w-4 h-4 text-zinc-500 shrink-0 hidden sm:block" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('studio')}
          className="flex items-center justify-between gap-3 p-4 min-h-[56px] rounded-2xl bg-zinc-900/70 border border-zinc-800/80 hover:border-pink-500/40 text-left transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-zinc-800 text-zinc-200 flex items-center justify-center shrink-0">
              <PenTool className="w-4 h-4" />
            </span>
            <span className="text-sm font-medium text-white truncate">{t.home.writeCaption}</span>
          </span>
          <ArrowRight className="w-4 h-4 text-zinc-500 shrink-0 hidden sm:block" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('video')}
          className="flex items-center justify-between gap-3 p-4 min-h-[56px] rounded-2xl bg-zinc-900/70 border border-pink-500/30 hover:border-pink-500/60 text-left transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl ig-gradient text-white flex items-center justify-center shrink-0">
              <Clapperboard className="w-4 h-4" />
            </span>
            <span className="text-sm font-medium text-white truncate">
              {language === 'hi' ? 'गाइड वीडियो' : 'Guide Video'}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 text-pink-400 shrink-0 hidden sm:block" />
        </button>
      </section>

      {/* Main Split: Today's Tasks + Organic Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-white">{t.home.dailyTasksTitle}</h2>
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="text-xs font-medium text-pink-400 hover:text-pink-300 cursor-pointer whitespace-nowrap"
            >
              {t.home.viewAllTasks}
            </button>
          </div>
          <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 divide-y divide-zinc-800/80">
            {DAILY_TASKS.slice(0, 4).map((task) => {
              const done = completedTaskIds.has(task.id);
              const busy = busyTaskId === task.id;
              return (
                <button
                  key={task.id}
                  type="button"
                  disabled={done || busy}
                  onClick={() => void onToggleTask(task.id, task.points)}
                  className="w-full flex items-start gap-3.5 p-4 text-left hover:bg-zinc-800/40 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default min-h-[64px]"
                >
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                      done
                        ? 'ig-gradient border-transparent text-white'
                        : 'border-zinc-600 bg-zinc-950 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span className="flex-1 min-w-0 space-y-0.5">
                    <span
                      className={`block text-sm font-medium ${
                        done ? 'text-zinc-500 line-through' : 'text-zinc-100'
                      }`}
                    >
                      {task.title[language]}
                    </span>
                    <span className="block text-xs text-zinc-400">{task.detail[language]}</span>
                  </span>
                  <span className="text-xs font-medium text-zinc-400 tabular-nums shrink-0 pt-0.5">
                    +{task.points}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-zinc-500">{t.home.pointsNote}</p>
        </section>

        <section className="lg:col-span-5 space-y-3">
          <h2 className="text-lg font-semibold text-white">{t.home.tipsTitle}</h2>
          <div className="rounded-2xl bg-zinc-900/60 border border-zinc-800/80 divide-y divide-zinc-800/80">
            {GROWTH_TIPS.map((tip) => (
              <article key={tip.id} className="p-4 space-y-1.5">
                <p className="text-xs text-pink-400 font-medium">{tip.category[language]}</p>
                <h3 className="text-sm font-semibold text-white">{tip.title[language]}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{tip.body[language]}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
