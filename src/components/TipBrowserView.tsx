import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  NotebookPen,
  Plus,
  Search,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../data/tipsData';
import { CategoryId, DevPocketState, Tip, TipFilter } from '../types';

interface TipBrowserViewProps {
  state: DevPocketState;
  allTips: Tip[];
  onToggleTip: (tipId: string) => void;
  onOpenScratchpad: (tip: Tip) => void;
  onOpenAddCustomTip: () => void;
  onDeleteCustomTip: (tipId: string) => void;
  onStartFocusWithTip: (tipId: string) => void;
}

export const TipBrowserView: React.FC<TipBrowserViewProps> = ({
  state,
  allTips,
  onToggleTip,
  onOpenScratchpad,
  onOpenAddCustomTip,
  onDeleteCustomTip,
  onStartFocusWithTip,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<TipFilter>('all');
  const [openCategories, setOpenCategories] = useState<Record<CategoryId, boolean>>({
    'paper-engineering': true,
    'mobile-terminal': true,
    'system-design': false,
    'offline-reading': false,
    'consistency-habits': false,
  });
  const [expandedTipId, setExpandedTipId] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredTips = useMemo(() => {
    return allTips.filter((tip) => {
      const isCompleted = state.completedIds.includes(tip.id);
      if (filter === 'todo' && isCompleted) return false;
      if (filter === 'completed' && !isCompleted) return false;

      if (!normalizedQuery) return true;
      const cat = CATEGORIES.find((c) => c.id === tip.categoryId);
      const haystack = [
        tip.title,
        tip.summary,
        ...tip.keywords,
        ...tip.actionSteps,
        cat?.title ?? '',
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [allTips, state.completedIds, filter, normalizedQuery]);

  const counts = useMemo(() => {
    const completed = allTips.filter((t) => state.completedIds.includes(t.id)).length;
    return {
      all: allTips.length,
      todo: allTips.length - completed,
      completed,
    };
  }, [allTips, state.completedIds]);

  const toggleCategory = (id: CategoryId) => {
    setOpenCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const isSearchingOrFiltering = normalizedQuery.length > 0 || filter !== 'all';

  return (
    <div className="space-y-5">
      {/* Header & Add Custom Tip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-50">
            Developer Tip Library
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            5 skill categories · {counts.completed} of {counts.all} completed
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddCustomTip}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#22c55e] px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-[#22c55e]/90 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Add Custom Tip</span>
        </button>
      </div>

      {/* Instant Search + Segmented Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tips (e.g. paper, Termux, design)..."
            aria-label="Search tips"
            className="h-11 w-full rounded-xl border border-slate-800 bg-slate-900 pl-10 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter tips by status"
          className="grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-slate-900 p-1 sm:w-auto shrink-0"
        >
          {(
            [
              { id: 'all', label: `All (${counts.all})` },
              { id: 'todo', label: `To-Do (${counts.todo})` },
              { id: 'completed', label: `Done (${counts.completed})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap font-mono tabular-nums ${
                filter === item.id
                  ? 'bg-slate-800 text-slate-50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Accordions */}
      {filteredTips.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
          <p className="text-base font-semibold text-slate-200">No matching tips found</p>
          <p className="mt-1 text-sm text-slate-400">
            Try clearing your search or switching back to All tips.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilter('all');
            }}
            className="mt-4 min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-medium text-slate-100 hover:bg-slate-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {CATEGORIES.map((category) => {
            const categoryTips = filteredTips.filter((t) => t.categoryId === category.id);
            if (categoryTips.length === 0 && isSearchingOrFiltering) {
              return null;
            }

            const totalInCategory = allTips.filter((t) => t.categoryId === category.id).length;
            const doneInCategory = allTips.filter(
              (t) => t.categoryId === category.id && state.completedIds.includes(t.id)
            ).length;

            const isExpanded = isSearchingOrFiltering || openCategories[category.id];

            return (
              <section
                key={category.id}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80"
              >
                <button
                  type="button"
                  onClick={() => toggleCategory(category.id)}
                  aria-expanded={isExpanded}
                  className="flex w-full min-h-[60px] items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-800/40"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-base font-semibold text-slate-100 truncate">
                        {category.title}
                      </h3>
                      <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                        {doneInCategory}/{totalInCategory}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400 line-clamp-1">
                      {category.subtitle}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="divide-y divide-slate-800/80 border-t border-slate-800/80">
                    {categoryTips.map((tip) => {
                      const isDone = state.completedIds.includes(tip.id);
                      const hasNote = !!state.notesByTipId[tip.id];
                      const isTipOpen = expandedTipId === tip.id;

                      return (
                        <div key={tip.id} className="px-4 py-3 sm:px-5">
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => onToggleTip(tip.id)}
                              aria-label={
                                isDone
                                  ? `Mark "${tip.title}" as incomplete`
                                  : `Mark "${tip.title}" as completed`
                              }
                              className="flex h-11 w-11 -ml-1.5 shrink-0 items-center justify-center rounded-xl transition-colors hover:bg-slate-800/60"
                            >
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                                  isDone
                                    ? 'border-[#22c55e] bg-[#22c55e] text-slate-950'
                                    : 'border-slate-600 bg-slate-950 text-transparent hover:border-slate-400'
                                }`}
                              >
                                <Check className="h-3.5 w-3.5 stroke-[3]" />
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTipId(isTipOpen ? null : tip.id)
                              }
                              aria-expanded={isTipOpen}
                              className="min-w-0 flex-1 py-1.5 text-left"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <span
                                  className={`text-sm sm:text-base font-medium transition-colors ${
                                    isDone
                                      ? 'text-slate-400 line-through'
                                      : 'text-slate-100'
                                  }`}
                                >
                                  {tip.title}
                                </span>
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                <span className="font-mono tabular-nums">
                                  {tip.durationLabel}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums text-[#22c55e]">
                                  +{tip.xp} XP
                                </span>
                                {hasNote && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-[#38bdf8]">Note saved</span>
                                  </>
                                )}
                                {tip.isCustom && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-slate-300">Custom</span>
                                  </>
                                )}
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => onOpenScratchpad(tip)}
                              aria-label={`Open scratchpad for ${tip.title}`}
                              className="flex h-11 min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-[#38bdf8]"
                              title="Scratchpad / Notes"
                            >
                              <NotebookPen
                                className={`h-4 w-4 ${hasNote ? 'text-[#38bdf8]' : ''}`}
                              />
                            </button>
                          </div>

                          {isTipOpen && (
                            <div className="ml-9 mt-2 pb-2 space-y-3">
                              <p className="text-sm leading-relaxed text-slate-300">
                                {tip.summary}
                              </p>

                              {tip.actionSteps.length > 0 && (
                                <ol className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                                  {tip.actionSteps.map((step, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                      <span className="font-mono text-xs text-slate-500 tabular-nums pt-0.5">
                                        0{i + 1}.
                                      </span>
                                      <span>{step}</span>
                                    </li>
                                  ))}
                                </ol>
                              )}

                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => onOpenScratchpad(tip)}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 text-xs font-medium text-slate-200 hover:border-[#38bdf8]/50 hover:text-white"
                                >
                                  <NotebookPen className="h-3.5 w-3.5 text-[#38bdf8]" />
                                  <span>{hasNote ? 'Edit Scratchpad' : 'Open Scratchpad'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onStartFocusWithTip(tip.id)}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 text-xs font-medium text-slate-200 hover:border-[#22c55e]/50 hover:text-white"
                                >
                                  <Timer className="h-3.5 w-3.5 text-[#22c55e]" />
                                  <span>25m Focus</span>
                                </button>

                                {tip.isCustom && (
                                  <button
                                    type="button"
                                    onClick={() => onDeleteCustomTip(tip.id)}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 text-xs font-medium text-red-300 hover:bg-red-500/20"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Delete</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
