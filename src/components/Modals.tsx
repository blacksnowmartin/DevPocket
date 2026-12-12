import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Flame,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES, getRankForXp } from '../data/tipsData';
import { CategoryId, DevPocketState, Tip } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

/* 1. Per-Tip Scratchpad Bottom Sheet / Modal */
interface ScratchpadSheetProps {
  tip: Tip | null;
  initialContent: string;
  onClose: () => void;
  onSave: (tipId: string, content: string) => void;
}

export const ScratchpadSheet: React.FC<ScratchpadSheetProps> = ({
  tip,
  initialContent,
  onClose,
  onSave,
}) => {
  const [content, setContent] = useState(initialContent);

  useEffect(() => {
    setContent(initialContent);
  }, [initialContent, tip]);

  if (!tip) return null;

  const insertSnippet = (snippet: string) => {
    setContent((prev) => (prev ? `${prev}\n${snippet}` : snippet));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(tip.id, content);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scratchpad-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-2xl"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-700 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="font-mono text-xs font-medium text-[#38bdf8]">
              Tip Scratchpad
            </span>
            <h3
              id="scratchpad-title"
              className="mt-0.5 text-lg font-semibold text-slate-100 truncate"
            >
              {tip.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scratchpad"
            className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick pseudocode snippet buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {[
            { label: '+ function', text: 'function solve(input) {\n  // TODO\n}' },
            { label: '+ TODO', text: 'TODO: ' },
            { label: '+ takeaway', text: 'Key insight: ' },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => insertSnippet(btn.text)}
              className="min-h-[34px] rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 font-mono text-xs text-slate-300 hover:border-[#38bdf8]/50 hover:text-white"
            >
              {btn.label}
            </button>
          ))}
        </div>

        <textarea
          rows={7}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Draft pseudocode, edge cases, or key takeaways from your reading..."
          className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 font-mono text-xs sm:text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
        />

        <div className="mt-4 flex items-center justify-between gap-3 pb-safe">
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {content.length} chars · Saved locally
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-slate-700 px-4 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#22c55e] px-5 text-xs font-semibold text-slate-950 hover:bg-[#22c55e]/90"
            >
              Save Note
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

/* 2. Custom Tip Creator Modal */
interface CustomTipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    summary: string;
    categoryId: CategoryId;
    durationLabel: string;
    keywords: string[];
    actionSteps: string[];
  }) => void;
}

export const CustomTipModal: React.FC<CustomTipModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<CategoryId>('paper-engineering');
  const [durationLabel, setDurationLabel] = useState('15 min');
  const [summary, setSummary] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [keywordsText, setKeywordsText] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const actionSteps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const keywords = keywordsText
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    onCreate({
      title,
      summary,
      categoryId,
      durationLabel,
      actionSteps,
      keywords,
    });

    setTitle('');
    setSummary('');
    setStepsText('');
    setKeywordsText('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-tip-title"
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full sm:max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-2xl"
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-700 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="custom-tip-title" className="text-lg font-semibold text-slate-100">
              Create Custom Developer Tip
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Add your own study goal or coding habit to any category.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="tip-title" className="block text-xs font-medium text-slate-300">
              Goal or Tip Title
            </label>
            <input
              id="tip-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement LRU Cache on Paper"
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="tip-cat" className="block text-xs font-medium text-slate-300">
                Category
              </label>
              <select
                id="tip-cat"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value as CategoryId)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-100 focus:border-[#38bdf8] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tip-dur" className="block text-xs font-medium text-slate-300">
                Estimated Time
              </label>
              <input
                id="tip-dur"
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                placeholder="15 min"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tip-summary" className="block text-xs font-medium text-slate-300">
              Description
            </label>
            <textarea
              id="tip-summary"
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What should you practice and why does it help?"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tip-steps" className="block text-xs font-medium text-slate-300">
              Action Steps (Optional, one per line)
            </label>
            <textarea
              id="tip-steps"
              rows={3}
              value={stepsText}
              onChange={(e) => setStepsText(e.target.value)}
              placeholder={'Sketch doubly-linked list nodes\nTrace get() and put() operations'}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tip-keywords" className="block text-xs font-medium text-slate-300">
              Search Keywords (Optional, comma-separated)
            </label>
            <input
              id="tip-keywords"
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="cache, paper, algorithms"
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5 pb-safe">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-slate-700 px-4 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#22c55e] px-5 text-xs font-semibold text-slate-950 hover:bg-[#22c55e]/90"
          >
            Add Tip
          </button>
        </div>
      </form>
    </div>
  );
};

/* 3. Shareable Progress Card Modal */
interface ShareProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: DevPocketState;
  totalTipsCount: number;
  effectiveStreak: number;
}

export const ShareProgressModal: React.FC<ShareProgressModalProps> = ({
  isOpen,
  onClose,
  state,
  totalTipsCount,
  effectiveStreak,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const rankInfo = getRankForXp(state.xp);
  const completedCount = state.completedIds.length;
  const notesCount =
    Object.keys(state.notesByTipId).length + state.standaloneNotes.length;

  const shareText = [
    `DevPocket Progress Update`,
    `Level ${rankInfo.current.level}: ${rankInfo.current.title} (${state.xp} XP)`,
    `Streak: ${effectiveStreak} day${effectiveStreak === 1 ? '' : 's'}`,
    `Completed Tips: ${completedCount}/${totalTipsCount}`,
    `Focus Sprints: ${state.focusSessionsCount} (${state.focusMinutesTotal}m) · Notes: ${notesCount}`,
    `Staying consistent even away from my laptop.`,
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'My DevPocket Consistency Card',
          text: shareText,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-card-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-2xl">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-700 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <h3 id="share-card-title" className="text-lg font-semibold text-slate-100">
            Share Progress Card
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Visual Card Preview */}
        <div className="mt-4 rounded-2xl border border-slate-700/80 bg-[#0f172a] p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-sm font-bold text-slate-50">DevPocket</span>
            <span className="font-mono text-xs text-[#22c55e] tabular-nums">
              Lvl {rankInfo.current.level} · {rankInfo.current.title}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-slate-400">Daily Streak</span>
              <p className="mt-0.5 flex items-center gap-1.5 font-mono text-2xl font-bold text-slate-50 tabular-nums">
                <Flame className="h-5 w-5 text-amber-400" />
                {effectiveStreak}d
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400">Experience</span>
              <p className="mt-0.5 font-mono text-2xl font-bold text-[#38bdf8] tabular-nums">
                {state.xp} XP
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400">Tips Mastered</span>
              <p className="mt-0.5 font-mono text-lg font-bold text-[#22c55e] tabular-nums">
                {completedCount}/{totalTipsCount}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400">Focus Time</span>
              <p className="mt-0.5 font-mono text-lg font-bold text-slate-100 tabular-nums">
                {state.focusMinutesTotal} min
              </p>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-800 pt-3 text-xs text-slate-400">
            Consistent every day — code anywhere, even without a laptop.
          </p>
        </div>

        <div className="mt-5 flex items-center gap-3 pb-safe">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 text-sm font-medium text-slate-100 hover:bg-slate-700"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#22c55e]" />
                <span>Copied Summary</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#38bdf8]" />
                <span>Copy Summary</span>
              </>
            )}
          </button>

          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#22c55e] px-4 text-sm font-semibold text-slate-950 hover:bg-[#22c55e]/90"
            >
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* 4. Settings & Safe Reset Modal */
interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: DevPocketState;
  totalTipsCount: number;
  onResetProgress: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  state,
  totalTipsCount,
  onResetProgress,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);

  if (!isOpen) return null;

  const notesCount =
    Object.keys(state.notesByTipId).length + state.standaloneNotes.length;

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmingReset(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6 shadow-2xl">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-700 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="settings-title" className="text-lg font-semibold text-slate-100">
              Settings & Offline Data
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              All progress is stored privately on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmingReset(false);
              onClose();
            }}
            aria-label="Close settings"
            className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 pb-safe">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <p className="text-xs font-medium text-slate-400">Local Storage Summary</p>
            <p className="mt-1 font-mono text-sm text-slate-200 tabular-nums">
              {state.completedIds.length}/{totalTipsCount} tips · {state.customTips.length} custom · {notesCount} notes
            </p>
          </div>

          <PWAInstallButton />

          {/* Safe Reset Progress Section */}
          <div className="border-t border-slate-800 pt-4">
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/20"
              >
                <Trash2 className="h-4 w-4" />
                <span>Reset All Progress</span>
              </button>
            ) : (
              <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-4 space-y-3">
                <div className="flex items-start gap-2.5 text-xs text-red-200">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                  <span>
                    This permanently clears your XP, daily streak, completed tips, custom tips, and scratchpad notes on this device.
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="flex-1 min-h-[40px] rounded-lg border border-slate-700 bg-slate-800 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="flex-1 min-h-[40px] rounded-lg bg-red-500 text-xs font-semibold text-white hover:bg-red-600"
                  >
                    Confirm Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
