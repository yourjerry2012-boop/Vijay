import React, { useMemo, useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DAILY_TASKS } from '../data/content';
import { getCopy } from '../i18n';
import { getTodayKey, VALIDATION, type GrowthEntry, type Language } from '../types';

interface TrackerTabProps {
  language: Language;
  entries: GrowthEntry[];
  completedTaskIds: Set<string>;
  busyTaskId: string | null;
  onAddEntry: (data: {
    dateKey: string;
    followers: number;
    following: number;
    note: string;
  }) => Promise<void>;
  onDeleteEntry: (entryId: string) => Promise<void>;
  onToggleTask: (taskId: string, points: number) => Promise<void>;
}

export const TrackerTab: React.FC<TrackerTabProps> = ({
  language,
  entries,
  completedTaskIds,
  busyTaskId,
  onAddEntry,
  onDeleteEntry,
  onToggleTask,
}) => {
  const t = getCopy(language);
  const [dateKey, setDateKey] = useState(getTodayKey());
  const [followers, setFollowers] = useState('');
  const [following, setFollowing] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sortedAsc = useMemo(
    () => [...entries].sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
    [entries]
  );

  const sortedDesc = useMemo(() => [...sortedAsc].reverse(), [sortedAsc]);

  const latest = sortedAsc.length > 0 ? sortedAsc[sortedAsc.length - 1] : null;
  const earliest = sortedAsc.length > 0 ? sortedAsc[0] : null;
  const netChange = latest && earliest ? latest.followers - earliest.followers : 0;

  const chartData = sortedAsc.map((e) => ({
    label: e.dateKey.slice(5),
    followers: e.followers,
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fCount = Number.parseInt(followers, 10);
    const fgCount = following.trim() ? Number.parseInt(following, 10) : 0;
    if (
      !VALIDATION.dateKeyRegex.test(dateKey) ||
      Number.isNaN(fCount) ||
      fCount < 0 ||
      Number.isNaN(fgCount) ||
      fgCount < 0
    ) {
      setError(t.tracker.invalidNumbers);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onAddEntry({
        dateKey,
        followers: fCount,
        following: fgCount,
        note: note.trim().slice(0, VALIDATION.maxNote),
      });
      setFollowers('');
      setFollowing('');
      setNote('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {t.tracker.title}
        </h1>
        <p className="text-sm text-zinc-400 max-w-2xl">{t.tracker.subtitle}</p>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 sm:p-5 space-y-1">
          <p className="text-xs text-zinc-400">{t.tracker.latest}</p>
          <p className="text-xl sm:text-3xl font-bold text-white tabular-nums">
            {latest ? latest.followers.toLocaleString() : '—'}
          </p>
        </div>
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 sm:p-5 space-y-1">
          <p className="text-xs text-zinc-400">{t.tracker.netChange}</p>
          <p
            className={`text-xl sm:text-3xl font-bold tabular-nums ${
              netChange > 0 ? 'text-pink-400' : netChange < 0 ? 'text-rose-400' : 'text-white'
            }`}
          >
            {sortedAsc.length >= 2 ? `${netChange >= 0 ? '+' : ''}${netChange.toLocaleString()}` : '—'}
          </p>
        </div>
        <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800/80 p-4 sm:p-5 space-y-1">
          <p className="text-xs text-zinc-400">{t.tracker.entriesCount}</p>
          <p className="text-xl sm:text-3xl font-bold text-white tabular-nums">{entries.length}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chart */}
        <section className="lg:col-span-7 rounded-3xl bg-zinc-900/75 border border-zinc-800/80 p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">{t.tracker.chartTitle}</h2>
          {chartData.length < 2 ? (
            <div className="h-[240px] flex items-center justify-center text-center px-4">
              <p className="text-sm text-zinc-400 max-w-sm">{t.tracker.chartEmpty}</p>
            </div>
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="followersFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ec4899" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#9333ea" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="label" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderColor: '#27272a',
                      borderRadius: '12px',
                      color: '#f4f4f5',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="followers"
                    stroke="#ec4899"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#followersFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
          <p className="text-xs text-zinc-500">{t.tracker.noGuaranteedNote}</p>
        </section>

        {/* Log Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-5 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-white">{t.tracker.logTitle}</h2>

          <div className="space-y-1.5">
            <label htmlFor="track-date" className="block text-xs font-medium text-zinc-300">
              {t.tracker.dateLabel}
            </label>
            <input
              id="track-date"
              type="date"
              value={dateKey}
              onChange={(e) => setDateKey(e.target.value)}
              className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="track-followers" className="block text-xs font-medium text-zinc-300">
                {t.tracker.followersLabel}
              </label>
              <input
                id="track-followers"
                type="number"
                min={0}
                inputMode="numeric"
                value={followers}
                onChange={(e) => setFollowers(e.target.value)}
                placeholder="1250"
                className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white tabular-nums focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="track-following" className="block text-xs font-medium text-zinc-300">
                {t.tracker.followingLabel}
              </label>
              <input
                id="track-following"
                type="number"
                min={0}
                inputMode="numeric"
                value={following}
                onChange={(e) => setFollowing(e.target.value)}
                placeholder="340"
                className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white tabular-nums focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="track-note" className="block text-xs font-medium text-zinc-300">
              {t.tracker.noteLabel}
            </label>
            <input
              id="track-note"
              type="text"
              maxLength={VALIDATION.maxNote}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.tracker.notePlaceholder}
              className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[48px] rounded-2xl ig-gradient text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
          >
            {saving ? t.common.loading : t.tracker.saveEntry}
          </button>
        </form>
      </div>

      {/* Daily Challenges Full Checklist */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-white">{t.tracker.tasksSection}</h2>
        <div className="rounded-2xl bg-zinc-900/65 border border-zinc-800/80 divide-y divide-zinc-800/80">
          {DAILY_TASKS.map((task) => {
            const done = completedTaskIds.has(task.id);
            const busy = busyTaskId === task.id;
            return (
              <div key={task.id} className="p-4 flex items-center justify-between gap-4">
                <div className="space-y-0.5 min-w-0">
                  <p className={`text-sm font-medium ${done ? 'text-zinc-500 line-through' : 'text-white'}`}>
                    {task.title[language]}
                  </p>
                  <p className="text-xs text-zinc-400">{task.detail[language]}</p>
                </div>
                <button
                  type="button"
                  disabled={done || busy}
                  onClick={() => void onToggleTask(task.id, task.points)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default ${
                    done
                      ? 'bg-zinc-800/70 text-pink-300'
                      : 'bg-zinc-950 border border-zinc-700 text-zinc-100 hover:border-pink-500/60'
                  }`}
                >
                  {done && <Check className="w-3.5 h-3.5" />}
                  <span className="tabular-nums">
                    {done ? t.tracker.taskDone : `+${task.points}`}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* History */}
      {sortedDesc.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-white">{t.tracker.historyTitle}</h2>
          <div className="rounded-2xl bg-zinc-900/65 border border-zinc-800/80 divide-y divide-zinc-800/80">
            {sortedDesc.map((entry) => (
              <div key={entry.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-white tabular-nums">
                    {entry.followers.toLocaleString()} {t.tracker.followersLabel.toLowerCase()}
                    {entry.following > 0 ? ` · ${entry.following.toLocaleString()} ${t.tracker.followingLabel.toLowerCase()}` : ''}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">
                    {entry.dateKey}
                    {entry.note ? ` · ${entry.note}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void onDeleteEntry(entry.id)}
                  aria-label="Delete entry"
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
