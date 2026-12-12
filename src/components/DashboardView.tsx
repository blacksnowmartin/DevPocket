import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  NotebookPen,
  RefreshCw,
  Share2,
  Timer,
  Trophy,
  ChevronRight,
} from 'lucide-react';
import { CATEGORIES, DEV_QUOTES, getRankForXp } from '../data/tipsData';
import { BONUS_DAILY_MISSION_XP, getLocalDateKey } from '../hooks/useDevPocketStore';
import { DevPocketState, TabId, Tip } from '../types';

interface DashboardViewProps {
  state: DevPocketState;
  allTips: Tip[];
  effectiveStreak: number;
  onCompleteMission: (tipId: string) => void;
  onRerollMission: () => void;
  onOpenScratchpad: (tip: Tip) => void;
  onOpenShare: () => void;
  onNavigateTab: (tab: TabId) => void;
  onStartFocusWithTip: (tipId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  allTips,
  effectiveStreak,
  onCompleteMission,
  onRerollMission,
  onOpenScratchpad,
  onOpenShare,
  onNavigateTab,
  onStartFocusWithTip,
}) => {
  const [quoteIdx, setQuoteIdx] = useState(() => {
    const dayOfYear = Math.floor(Date.now() / 86400000);
    return dayOfYear % DEV_QUOTES.length;
  });

  const rankInfo = useMemo(() => getRankForXp(state.xp), [state.xp]);
  const missionTip = useMemo(() => {
    if (!state.dailyMission) return null;
    return allTips.find((t) => t.id === state.dailyMission?.tipId) ?? null;
  }, [allTips, state.dailyMission]);

  const missionCategory = useMemo(() => {
    if (!missionTip) return null;
    return CATEGORIES.find((c) => c.id === missionTip.categoryId) ?? null;
  }, [missionTip]);

  const isMissionCompleted =
    !!missionTip && state.completedIds.includes(missionTip.id);

  // Build 7-day consistency strip ending today
  const last7Days = useMemo(() => {
    const days: { key: string; label: string; dayNum: string; active: boolean; isToday: boolean }[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = getLocalDateKey(d);
      const label = d.toLocaleDateString('en-US', { weekday: 'narrow' });
      const dayNum = String(d.getDate());
      days.push({
        key,
        label,
        dayNum,
        active: state.activeDates.includes(key),
        isToday: i === 0,
      });
    }
    return days;
  }, [state.activeDates]);

  const completedCount = state.completedIds.length;
  const totalTipsCount = allTips.length;
  const completionPct =
    totalTipsCount > 0 ? Math.round((completedCount / totalTipsCount) * 100) : 0;

  const quote = DEV_QUOTES[quoteIdx];

  return (
    <div className="space-y-6">
      {/* Top 2-column desktop split: Hero Daily Mission + Streak & Rank Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* Dominant Focal Anchor: Daily Focus Challenge */}
        <section
          aria-labelledby="daily-mission-heading"
          className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 lg:col-span-7"
        >
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-xs font-semibold tracking-wide text-[#22c55e]">
                Daily Focus Challenge
              </span>
              {missionTip && !isMissionCompleted && (
                <button
                  type="button"
                  onClick={onRerollMission}
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-2.5 text-xs font-medium text-slate-400 transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
                  title="Pick another uncompleted mission"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Swap Mission</span>
                </button>
              )}
            </div>

            {missionTip ? (
              <div className="mt-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span>{missionCategory?.title}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{missionTip.durationLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-[#38bdf8]">
                    +{missionTip.xp + BONUS_DAILY_MISSION_XP} XP
                  </span>
                </div>

                <h2
                  id="daily-mission-heading"
                  className="mt-2.5 text-xl sm:text-2xl font-bold tracking-tight text-slate-50 [text-wrap:balance]"
                >
                  {missionTip.title}
                </h2>

                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-slate-300">
                  {missionTip.summary}
                </p>

                {missionTip.actionSteps.length > 0 && (
                  <ol className="mt-4 space-y-2 border-t border-slate-800/80 pt-4">
                    {missionTip.actionSteps.map((step, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 text-sm text-slate-300"
                      >
                        <span className="font-mono text-xs font-semibold text-slate-500 pt-0.5 tabular-nums">
                          0{index + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            ) : (
              <div className="mt-4 py-4">
                <h2
                  id="daily-mission-heading"
                  className="text-xl sm:text-2xl font-bold text-slate-50"
                >
                  All Missions Completed
                </h2>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                  You have checked off every tip in your current library. Add a custom study goal or run a 25-minute Focus Timer session to keep your streak climbing.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-slate-800/80">
            {missionTip ? (
              <>
                <button
                  type="button"
                  onClick={() => onCompleteMission(missionTip.id)}
                  className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-transform active:scale-[0.98] whitespace-nowrap ${
                    isMissionCompleted
                      ? 'border border-[#22c55e]/40 bg-[#22c55e]/15 text-[#22c55e] hover:bg-[#22c55e]/20'
                      : 'bg-[#22c55e] text-slate-950 hover:bg-[#22c55e]/90'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    {isMissionCompleted ? 'Mission Completed' : 'Complete Mission'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenScratchpad(missionTip)}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 whitespace-nowrap"
                >
                  <NotebookPen className="h-4 w-4 shrink-0 text-[#38bdf8]" />
                  <span>
                    {state.notesByTipId[missionTip.id] ? 'Edit Note' : 'Scratchpad'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onStartFocusWithTip(missionTip.id)}
                  aria-label="Start 25 minute focus sprint for this mission"
                  className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800"
                  title="Start 25m focus sprint"
                >
                  <Timer className="h-4 w-4 text-[#38bdf8]" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateTab('tips')}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#38bdf8] px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-[#38bdf8]/90 whitespace-nowrap"
              >
                <span>Add Custom Tip</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>

        {/* Right Column: Streak, Developer Level & Weekly Activity */}
        <section
          aria-label="Consistency and Level Progress"
          className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6 lg:col-span-5"
        >
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-400">Current Developer Rank</p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="font-mono text-sm font-semibold text-[#38bdf8] tabular-nums">
                    Lvl {rankInfo.current.level}
                  </span>
                  <h3 className="text-lg font-bold text-slate-50">
                    {rankInfo.current.title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenShare}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#38bdf8]/50 hover:text-white whitespace-nowrap shrink-0"
              >
                <Share2 className="h-3.5 w-3.5 text-[#38bdf8]" />
                <span>Share</span>
              </button>
            </div>

            {/* XP Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
                <span>{state.xp} XP earned</span>
                <span>
                  {rankInfo.next
                    ? `${rankInfo.xpNeededForNext} XP to Lvl ${rankInfo.next.level}`
                    : 'Max Rank Achieved'}
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#22c55e] to-[#38bdf8] transition-all duration-300"
                  style={{ width: `${rankInfo.progressPercent}%` }}
                />
              </div>
            </div>

            {/* Key Stats Row */}
            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-5">
              <div>
                <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                  <Flame className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                  <span>Streak</span>
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-slate-50 tabular-nums">
                  {effectiveStreak}d
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                  <Trophy className="h-3.5 w-3.5 text-[#22c55e] shrink-0" />
                  <span>Tips</span>
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-slate-50 tabular-nums">
                  {completedCount}/{totalTipsCount}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                  <Timer className="h-3.5 w-3.5 text-[#38bdf8] shrink-0" />
                  <span>Sprints</span>
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-slate-50 tabular-nums">
                  {state.focusSessionsCount}
                </p>
              </div>
            </div>
          </div>

          {/* 7-Day Consistency Strip */}
          <div className="mt-6 border-t border-slate-800/80 pt-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Last 7 Days</span>
              <span className="font-mono tabular-nums">{completionPct}% library done</span>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {last7Days.map((day) => (
                <div
                  key={day.key}
                  className={`flex flex-col items-center justify-center rounded-xl py-2 border ${
                    day.active
                      ? 'border-[#22c55e]/40 bg-[#22c55e]/15 text-[#22c55e]'
                      : day.isToday
                      ? 'border-slate-700 bg-slate-800/60 text-slate-200'
                      : 'border-slate-800/80 bg-slate-950/50 text-slate-500'
                  }`}
                >
                  <span className="text-[11px] font-medium">{day.label}</span>
                  <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums">
                    {day.dayNum}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Row: Motivational Dev Quote & Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-label="Developer Quote"
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 lg:col-span-8 flex flex-col justify-between gap-4"
        >
          <blockquote className="text-base sm:text-lg font-medium leading-relaxed text-slate-100">
            “{quote.text}”
          </blockquote>
          <div className="flex items-center justify-between gap-4 pt-2">
            <div className="text-xs text-slate-400">
              <span className="font-semibold text-slate-200">{quote.author}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{quote.role}</span>
            </div>
            <button
              type="button"
              onClick={() => setQuoteIdx((prev) => (prev + 1) % DEV_QUOTES.length)}
              className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-medium text-[#38bdf8] hover:text-[#38bdf8]/80 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Next Quote</span>
            </button>
          </div>
        </section>

        <section
          aria-label="Quick Shortcuts"
          className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 lg:col-span-4 flex flex-col justify-between gap-3"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Away from your laptop?</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Browse all 5 skill categories or launch a 25-minute offline study timer.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigateTab('tips')}
              className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-medium text-slate-100 hover:border-slate-600 transition-colors whitespace-nowrap"
            >
              Browse Tips
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('timer')}
              className="min-h-[44px] rounded-xl border border-[#38bdf8]/30 bg-[#38bdf8]/10 px-3 py-2 text-xs font-medium text-[#38bdf8] hover:bg-[#38bdf8]/15 transition-colors whitespace-nowrap"
            >
              25m Focus
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
