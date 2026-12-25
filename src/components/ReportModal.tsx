import React, { useState } from 'react';
import { X } from 'lucide-react';
import { getCopy } from '../i18n';
import type { Language, ReportReason } from '../types';

interface ReportModalProps {
  language: Language;
  targetHandle: string;
  targetType: 'profile' | 'reel';
  onClose: () => void;
  onSubmit: (reason: ReportReason, details: string) => Promise<void>;
}

const REASONS: ReportReason[] = ['spam', 'fake', 'harassment', 'inappropriate'];

export const ReportModal: React.FC<ReportModalProps> = ({
  language,
  targetHandle,
  targetType,
  onClose,
  onSubmit,
}) => {
  const t = getCopy(language);
  const [reason, setReason] = useState<ReportReason>('spam');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(reason, details.trim().slice(0, 300));
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-zinc-900 border border-zinc-800 p-6 space-y-5">
        <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-white">{t.report.title}</h3>
            <p className="text-xs text-zinc-400">
              @{targetHandle} · {targetType === 'profile' ? t.nav.discover : t.nav.reels}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-zinc-300 mb-2">{t.report.reasonLabel}</legend>
            {REASONS.map((key) => (
              <label
                key={key}
                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                  reason === key
                    ? 'bg-pink-500/10 border-pink-500/50 text-white'
                    : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                <input
                  type="radio"
                  name="reportReason"
                  value={key}
                  checked={reason === key}
                  onChange={() => setReason(key)}
                  className="accent-pink-500"
                />
                <span className="text-sm">{t.report.reasons[key]}</span>
              </label>
            ))}
          </fieldset>

          <div className="space-y-1.5">
            <label htmlFor="report-details" className="block text-xs font-medium text-zinc-300">
              {t.report.detailsLabel}
            </label>
            <textarea
              id="report-details"
              rows={3}
              maxLength={300}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={t.report.detailsPlaceholder}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[44px] rounded-xl bg-zinc-800 text-sm font-medium text-zinc-200 hover:bg-zinc-700 cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 min-h-[44px] rounded-xl bg-rose-600 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? t.common.loading : t.report.submit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
