export type CategoryId =
  | 'paper-engineering'
  | 'mobile-terminal'
  | 'system-design'
  | 'offline-reading'
  | 'consistency-habits';

export interface Category {
  id: CategoryId;
  title: string;
  subtitle: string;
  accentColor: 'green' | 'blue';
}

export interface Tip {
  id: string;
  categoryId: CategoryId;
  title: string;
  summary: string;
  actionSteps: string[];
  durationLabel: string;
  xp: number;
  keywords: string[];
  isCustom?: boolean;
  createdAt?: string;
}

export interface TipNote {
  content: string;
  updatedAt: string;
}

export interface StandaloneNote {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface DailyMissionState {
  date: string;
  tipId: string;
  completed: boolean;
}

export interface DevRank {
  level: number;
  title: string;
  minXp: number;
}

export interface DevQuote {
  text: string;
  author: string;
  role: string;
}

export type TabId = 'dashboard' | 'tips' | 'timer' | 'notes';
export type TipFilter = 'all' | 'todo' | 'completed';

export interface DevPocketState {
  completedIds: string[];
  customTips: Tip[];
  notesByTipId: Record<string, TipNote>;
  standaloneNotes: StandaloneNote[];
  xp: number;
  streakCount: number;
  lastActiveDate: string | null;
  activeDates: string[];
  focusSessionsCount: number;
  focusMinutesTotal: number;
  dailyMission: DailyMissionState | null;
}
