import React, { useState } from 'react';
import { Check, Copy, PenTool } from 'lucide-react';
import { NICHES } from '../data/content';
import { getCopy } from '../i18n';
import type { Language } from '../types';

type StudioMode = 'captions' | 'hashtags' | 'bio';
type StudioTone = 'aesthetic' | 'bold' | 'minimal' | 'storytelling' | 'hindi-mix';

interface StudioTabProps {
  language: Language;
  defaultNiche: string;
  onToast: (msg: string) => void;
}

const TONE_KEYS: StudioTone[] = ['aesthetic', 'bold', 'minimal', 'storytelling', 'hindi-mix'];

export const StudioTab: React.FC<StudioTabProps> = ({ language, defaultNiche, onToast }) => {
  const t = getCopy(language);
  const [mode, setMode] = useState<StudioMode>('captions');
  const [niche, setNiche] = useState(defaultNiche || NICHES[0]);
  const [tone, setTone] = useState<StudioTone>('aesthetic');
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<string[]>([]);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError(t.studio.topicPlaceholder);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const response = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          niche,
          tone,
          topic: topic.trim(),
          language,
        }),
      });
      const data = (await response.json()) as {
        items?: string[];
        hashtags?: string[];
        error?: string;
      };
      if (!response.ok) {
        setError(data.error || t.studio.errorGeneric);
        return;
      }
      setItems(Array.isArray(data.items) ? data.items : []);
      setHashtags(Array.isArray(data.hashtags) ? data.hashtags : []);
    } catch {
      setError(t.studio.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(key);
      onToast(t.studio.copied);
      setTimeout(() => setCopiedIdx((curr) => (curr === key ? null : curr)), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {t.studio.title}
        </h1>
        <p className="text-sm text-zinc-400 max-w-2xl">{t.studio.subtitle}</p>
      </div>

      {/* Segmented Mode Control */}
      <div className="inline-flex p-1 rounded-2xl bg-zinc-900 border border-zinc-800 w-full sm:w-auto">
        {(
          [
            ['captions', t.studio.modeCaptions],
            ['hashtags', t.studio.modeHashtags],
            ['bio', t.studio.modeBio],
          ] as [StudioMode, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setMode(key);
              setError(null);
            }}
            className={`flex-1 sm:flex-initial px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
              mode === key ? 'ig-gradient text-white' : 'text-zinc-400 hover:text-zinc-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={(e) => void handleGenerate(e)}
          className="lg:col-span-5 rounded-3xl bg-zinc-900/80 border border-zinc-800 p-5 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="studio-niche" className="block text-xs font-medium text-zinc-300">
                {t.studio.nicheLabel}
              </label>
              <select
                id="studio-niche"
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

            <div className="space-y-1.5">
              <label htmlFor="studio-tone" className="block text-xs font-medium text-zinc-300">
                {t.studio.toneLabel}
              </label>
              <select
                id="studio-tone"
                value={tone}
                onChange={(e) => setTone(e.target.value as StudioTone)}
                className="w-full min-h-[44px] rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white focus:outline-none focus:border-pink-500"
              >
                {TONE_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {t.studio.tones[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="studio-topic" className="block text-xs font-medium text-zinc-300">
              {t.studio.topicLabel}
            </label>
            <textarea
              id="studio-topic"
              rows={4}
              maxLength={200}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t.studio.topicPlaceholder}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] rounded-2xl ig-gradient text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 cursor-pointer transition-opacity"
          >
            <PenTool className="w-4 h-4" />
            <span>{loading ? t.studio.generating : t.studio.generate}</span>
          </button>
        </form>

        {/* Output Panel */}
        <section className="lg:col-span-7 space-y-4">
          {items.length === 0 && hashtags.length === 0 ? (
            <div className="rounded-3xl bg-zinc-900/40 border border-zinc-800/80 p-10 text-center space-y-2">
              <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
                {t.studio.emptyResults}
              </p>
            </div>
          ) : (
            <>
              {items.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-base font-semibold text-white">{t.studio.resultsTitle}</h2>
                  <div className="space-y-3">
                    {items.map((text, idx) => {
                      const key = `item-${idx}`;
                      const isCopied = copiedIdx === key;
                      return (
                        <div
                          key={key}
                          className="rounded-2xl bg-zinc-900/75 border border-zinc-800/80 p-4 flex items-start justify-between gap-4"
                        >
                          <p className="text-sm text-zinc-100 whitespace-pre-line leading-relaxed flex-1">
                            {text}
                          </p>
                          <button
                            type="button"
                            onClick={() => void copyText(text, key)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-medium text-zinc-200 hover:border-zinc-600 shrink-0 cursor-pointer"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5 text-pink-400" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{isCopied ? t.studio.copied : t.studio.copy}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {hashtags.length > 0 && (
                <div className="rounded-2xl bg-zinc-900/75 border border-zinc-800/80 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-base font-semibold text-white">{t.studio.hashtagsTitle}</h2>
                    <button
                      type="button"
                      onClick={() => void copyText(hashtags.join(' '), 'all-tags')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-medium text-zinc-200 hover:border-zinc-600 cursor-pointer whitespace-nowrap"
                    >
                      {copiedIdx === 'all-tags' ? (
                        <Check className="w-3.5 h-3.5 text-pink-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedIdx === 'all-tags' ? t.studio.copied : t.studio.copyAll}</span>
                    </button>
                  </div>
                  <p className="text-sm text-pink-300/95 leading-7 select-all">
                    {hashtags.join('  ')}
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};
