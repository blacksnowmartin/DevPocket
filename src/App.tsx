/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Flame,
  Home,
  Layers,
  NotebookPen,
  Settings,
  Timer,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { FocusTimerView } from './components/FocusTimerView';
import {
  CustomTipModal,
  ScratchpadSheet,
  SettingsModal,
  ShareProgressModal,
} from './components/Modals';
import { NotesView } from './components/NotesView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TipBrowserView } from './components/TipBrowserView';
import { getRankForXp } from './data/tipsData';
import { useDevPocketStore } from './hooks/useDevPocketStore';
import { TabId, Tip } from './types';

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Daily Focus', icon: Home },
  { id: 'tips', label: 'All Tips', icon: Layers },
  { id: 'timer', label: 'Focus Timer', icon: Timer },
  { id: 'notes', label: 'My Notes', icon: NotebookPen },
];

export default function App() {
  const {
    state,
    allTips,
    effectiveStreak,
    toggleTipComplete,
    rerollDailyMission,
    saveTipNote,
    addStandaloneNote,
    updateStandaloneNote,
    deleteStandaloneNote,
    addCustomTip,
    deleteCustomTip,
    completeFocusSession,
    resetAllProgress,
  } = useDevPocketStore();

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [scratchpadTip, setScratchpadTip] = useState<Tip | null>(null);
  const [isCustomTipOpen, setIsCustomTipOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [focusLinkedTipId, setFocusLinkedTipId] = useState<string | null>(null);

  const rankInfo = useMemo(() => getRankForXp(state.xp), [state.xp]);

  const handleStartFocusWithTip = (tipId: string) => {
    setFocusLinkedTipId(tipId);
    setActiveTab('timer');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100">
      {/* Desktop Persistent Sidebar Rail (lg+) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-800/90 lg:bg-slate-950/70">
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800/80">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('dashboard');
            }}
            className="font-mono text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap"
          >
            DevPocket
          </a>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 space-y-1.5 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-800/90 text-[#22c55e]'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/80 p-4 space-y-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[#38bdf8] tabular-nums">
                Lvl {rankInfo.current.level}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-amber-300 tabular-nums">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                {effectiveStreak}d
              </span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-100 truncate">
              {rankInfo.current.title}
            </p>
            <p className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
              {state.xp} XP
            </p>
          </div>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="flex w-full min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-slate-100"
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span>Settings & Reset</span>
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="lg:pl-64">
        {/* Compact Top Header (non-sticky on mobile so total sticky height stays <10% for 15% mobile cap) */}
        <header className="flex h-14 items-center justify-between gap-4 border-b border-slate-800/80 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('dashboard');
            }}
            className="font-mono text-base font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 lg:hidden"
          >
            DevPocket
          </a>

          <div className="hidden lg:block text-sm font-medium text-slate-400">
            {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                {effectiveStreak}d
              </span>
              <span aria-hidden="true" className="text-slate-700">/</span>
              <span className="text-[#38bdf8]">{state.xp} XP</span>
            </div>

            <div className="lg:hidden">
              <PWAInstallButton compact />
            </div>

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Open settings"
              className="flex min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 lg:hidden"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Content */}
        <main className="mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:py-8">
          <OfflineIndicator />

          {activeTab === 'dashboard' && (
            <DashboardView
              state={state}
              allTips={allTips}
              effectiveStreak={effectiveStreak}
              onCompleteMission={(tipId) => toggleTipComplete(tipId, true)}
              onRerollMission={rerollDailyMission}
              onOpenScratchpad={(tip) => setScratchpadTip(tip)}
              onOpenShare={() => setIsShareOpen(true)}
              onNavigateTab={setActiveTab}
              onStartFocusWithTip={handleStartFocusWithTip}
            />
          )}

          {activeTab === 'tips' && (
            <TipBrowserView
              state={state}
              allTips={allTips}
              onToggleTip={(tipId) => toggleTipComplete(tipId)}
              onOpenScratchpad={(tip) => setScratchpadTip(tip)}
              onOpenAddCustomTip={() => setIsCustomTipOpen(true)}
              onDeleteCustomTip={deleteCustomTip}
              onStartFocusWithTip={handleStartFocusWithTip}
            />
          )}

          {activeTab === 'timer' && (
            <FocusTimerView
              allTips={allTips}
              linkedTipId={focusLinkedTipId}
              onSelectLinkedTip={setFocusLinkedTipId}
              focusSessionsCount={state.focusSessionsCount}
              focusMinutesTotal={state.focusMinutesTotal}
              onCompleteSession={completeFocusSession}
            />
          )}

          {activeTab === 'notes' && (
            <NotesView
              state={state}
              allTips={allTips}
              onOpenTipScratchpad={(tip) => setScratchpadTip(tip)}
              onAddStandaloneNote={addStandaloneNote}
              onUpdateStandaloneNote={updateStandaloneNote}
              onDeleteStandaloneNote={deleteStandaloneNote}
            />
          )}
        </main>
      </div>

      {/* Fixed Thumb-Friendly Bottom Tab Bar (Mobile & Tablet < lg) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-slate-900/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid h-15 grid-cols-4 items-center">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
                  isActive ? 'text-[#22c55e]' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Sheets */}
      <ScratchpadSheet
        tip={scratchpadTip}
        initialContent={
          scratchpadTip ? state.notesByTipId[scratchpadTip.id]?.content ?? '' : ''
        }
        onClose={() => setScratchpadTip(null)}
        onSave={saveTipNote}
      />

      <CustomTipModal
        isOpen={isCustomTipOpen}
        onClose={() => setIsCustomTipOpen(false)}
        onCreate={addCustomTip}
      />

      <ShareProgressModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        state={state}
        totalTipsCount={allTips.length}
        effectiveStreak={effectiveStreak}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        state={state}
        totalTipsCount={allTips.length}
        onResetProgress={resetAllProgress}
      />
    </div>
  );
}
