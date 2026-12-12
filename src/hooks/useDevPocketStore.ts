import { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { BUILTIN_TIPS } from '../data/tipsData';
import { CategoryId, DevPocketState, Tip } from '../types';

const STORAGE_KEY = 'devpocket_state_v1';

export const BONUS_DAILY_MISSION_XP = 25;
export const FOCUS_SESSION_XP = 60;

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getLocalDateKey(dt);
}

function triggerCelebrationConfetti() {
  if (typeof window === 'undefined') return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  try {
    confetti({
      particleCount: 55,
      spread: 65,
      origin: { y: 0.72 },
      colors: ['#22c55e', '#38bdf8', '#f8fafc', '#4ade80'],
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore if canvas context unavailable
  }
}

function pickRandomUncompletedTipId(tips: Tip[], completedIds: string[], excludeId?: string): string | null {
  const pool = tips.filter((t) => !completedIds.includes(t.id) && t.id !== excludeId);
  if (pool.length > 0) {
    return pool[Math.floor(Math.random() * pool.length)].id;
  }
  const fallbackPool = tips.filter((t) => !completedIds.includes(t.id));
  if (fallbackPool.length > 0) {
    return fallbackPool[Math.floor(Math.random() * fallbackPool.length)].id;
  }
  return null;
}

const DEFAULT_STATE: DevPocketState = {
  completedIds: [],
  customTips: [],
  notesByTipId: {},
  standaloneNotes: [],
  xp: 0,
  streakCount: 0,
  lastActiveDate: null,
  activeDates: [],
  focusSessionsCount: 0,
  focusMinutesTotal: 0,
  dailyMission: null,
};

function loadState(): DevPocketState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<DevPocketState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      customTips: Array.isArray(parsed.customTips) ? parsed.customTips : [],
      notesByTipId: parsed.notesByTipId && typeof parsed.notesByTipId === 'object' ? parsed.notesByTipId : {},
      standaloneNotes: Array.isArray(parsed.standaloneNotes) ? parsed.standaloneNotes : [],
      activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function applyDailyActivity(prev: DevPocketState, today: string): Pick<DevPocketState, 'streakCount' | 'lastActiveDate' | 'activeDates'> {
  const nextActiveDates = prev.activeDates.includes(today)
    ? prev.activeDates
    : [...prev.activeDates, today].slice(-60);

  if (prev.lastActiveDate === today) {
    return {
      streakCount: Math.max(1, prev.streakCount),
      lastActiveDate: today,
      activeDates: nextActiveDates,
    };
  }

  const yesterday = getPreviousDateKey(today);
  const nextStreak = prev.lastActiveDate === yesterday ? prev.streakCount + 1 : 1;

  return {
    streakCount: nextStreak,
    lastActiveDate: today,
    activeDates: nextActiveDates,
  };
}

export function useDevPocketStore() {
  const [state, setState] = useState<DevPocketState>(() => loadState());

  const allTips = useMemo(() => [...BUILTIN_TIPS, ...state.customTips], [state.customTips]);

  // Compute effective streak (if user missed yesterday and today, displayed streak resets to 0 unless active today/yesterday)
  const todayKey = getLocalDateKey();
  const yesterdayKey = getPreviousDateKey(todayKey);
  const effectiveStreak =
    state.lastActiveDate === todayKey || state.lastActiveDate === yesterdayKey
      ? state.streakCount
      : 0;

  // Ensure a valid Daily Mission exists for today
  useEffect(() => {
    const currentTipExists =
      state.dailyMission && allTips.some((t) => t.id === state.dailyMission?.tipId);

    if (!state.dailyMission || state.dailyMission.date !== todayKey || !currentTipExists) {
      const pickedId = pickRandomUncompletedTipId(allTips, state.completedIds);
      if (pickedId) {
        setState((prev) => ({
          ...prev,
          dailyMission: {
            date: todayKey,
            tipId: pickedId,
            completed: prev.completedIds.includes(pickedId),
          },
        }));
      } else if (state.dailyMission && state.dailyMission.date !== todayKey) {
        setState((prev) => ({
          ...prev,
          dailyMission: null,
        }));
      }
    }
  }, [todayKey, allTips, state.completedIds, state.dailyMission]);

  // Persist state in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const toggleTipComplete = useCallback((tipId: string, viaDailyMission = false) => {
    let wasNewlyCompleted = false;

    setState((prev) => {
      const mergedTips = [...BUILTIN_TIPS, ...prev.customTips];
      const tip = mergedTips.find((t) => t.id === tipId);
      if (!tip) return prev;

      const isAlreadyDone = prev.completedIds.includes(tipId);
      if (isAlreadyDone) {
        const nextCompleted = prev.completedIds.filter((id) => id !== tipId);
        const isMissionTip = prev.dailyMission?.tipId === tipId && prev.dailyMission.date === todayKey;
        const xpDelta = tip.xp + (isMissionTip && prev.dailyMission?.completed ? BONUS_DAILY_MISSION_XP : 0);

        return {
          ...prev,
          completedIds: nextCompleted,
          xp: Math.max(0, prev.xp - xpDelta),
          dailyMission: isMissionTip && prev.dailyMission
            ? { ...prev.dailyMission, completed: false }
            : prev.dailyMission,
        };
      }

      wasNewlyCompleted = true;
      const isMissionTip =
        viaDailyMission ||
        (prev.dailyMission?.tipId === tipId && prev.dailyMission.date === todayKey);

      const gainedXp = tip.xp + (isMissionTip ? BONUS_DAILY_MISSION_XP : 0);
      const activity = applyDailyActivity(prev, todayKey);

      return {
        ...prev,
        completedIds: [...prev.completedIds, tipId],
        xp: prev.xp + gainedXp,
        ...activity,
        dailyMission:
          prev.dailyMission?.tipId === tipId && prev.dailyMission.date === todayKey
            ? { ...prev.dailyMission, completed: true }
            : prev.dailyMission,
      };
    });

    if (wasNewlyCompleted) {
      triggerCelebrationConfetti();
    }
  }, [todayKey]);

  const rerollDailyMission = useCallback(() => {
    setState((prev) => {
      const mergedTips = [...BUILTIN_TIPS, ...prev.customTips];
      const nextId = pickRandomUncompletedTipId(
        mergedTips,
        prev.completedIds,
        prev.dailyMission?.tipId
      );
      if (!nextId) return prev;
      return {
        ...prev,
        dailyMission: {
          date: todayKey,
          tipId: nextId,
          completed: prev.completedIds.includes(nextId),
        },
      };
    });
  }, [todayKey]);

  const saveTipNote = useCallback((tipId: string, content: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.notesByTipId };
      if (!content.trim()) {
        delete nextNotes[tipId];
      } else {
        nextNotes[tipId] = {
          content,
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ...prev,
        notesByTipId: nextNotes,
      };
    });
  }, []);

  const addStandaloneNote = useCallback((title: string, content: string) => {
    const newNote = {
      id: `note-${Date.now()}`,
      title: title.trim() || 'Untitled Pseudocode',
      content,
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      standaloneNotes: [newNote, ...prev.standaloneNotes],
    }));
    return newNote.id;
  }, []);

  const updateStandaloneNote = useCallback((id: string, title: string, content: string) => {
    setState((prev) => ({
      ...prev,
      standaloneNotes: prev.standaloneNotes.map((n) =>
        n.id === id
          ? {
              ...n,
              title: title.trim() || 'Untitled Pseudocode',
              content,
              updatedAt: new Date().toISOString(),
            }
          : n
      ),
    }));
  }, []);

  const deleteStandaloneNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      standaloneNotes: prev.standaloneNotes.filter((n) => n.id !== id),
    }));
  }, []);

  const addCustomTip = useCallback(
    (payload: {
      title: string;
      summary: string;
      categoryId: CategoryId;
      durationLabel: string;
      keywords: string[];
      actionSteps: string[];
    }) => {
      const newTip: Tip = {
        id: `custom-${Date.now()}`,
        categoryId: payload.categoryId,
        title: payload.title.trim(),
        summary: payload.summary.trim(),
        actionSteps: payload.actionSteps.filter((s) => s.trim().length > 0),
        durationLabel: payload.durationLabel.trim() || '15 min',
        xp: 50,
        keywords: payload.keywords,
        isCustom: true,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        customTips: [newTip, ...prev.customTips],
      }));
      return newTip;
    },
    []
  );

  const deleteCustomTip = useCallback((tipId: string) => {
    setState((prev) => {
      const nextNotes = { ...prev.notesByTipId };
      delete nextNotes[tipId];
      return {
        ...prev,
        customTips: prev.customTips.filter((t) => t.id !== tipId),
        completedIds: prev.completedIds.filter((id) => id !== tipId),
        notesByTipId: nextNotes,
        dailyMission:
          prev.dailyMission?.tipId === tipId ? null : prev.dailyMission,
      };
    });
  }, []);

  const completeFocusSession = useCallback(
    (minutes: number) => {
      setState((prev) => {
        const activity = applyDailyActivity(prev, todayKey);
        return {
          ...prev,
          xp: prev.xp + FOCUS_SESSION_XP,
          focusSessionsCount: prev.focusSessionsCount + 1,
          focusMinutesTotal: prev.focusMinutesTotal + minutes,
          ...activity,
        };
      });
      triggerCelebrationConfetti();
    },
    [todayKey]
  );

  const resetAllProgress = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    const pickedId = pickRandomUncompletedTipId(BUILTIN_TIPS, []);
    setState({
      ...DEFAULT_STATE,
      dailyMission: pickedId
        ? {
            date: todayKey,
            tipId: pickedId,
            completed: false,
          }
        : null,
    });
  }, [todayKey]);

  return {
    state,
    allTips,
    effectiveStreak,
    todayKey,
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
  };
}
