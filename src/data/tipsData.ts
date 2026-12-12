import { Category, DevQuote, DevRank, Tip } from '../types';

export const CATEGORIES: Category[] = [
  {
    id: 'paper-engineering',
    title: 'Paper & Pen Engineering',
    subtitle: 'Algorithm tracing, dry runs, and mental debugging without an IDE.',
    accentColor: 'green',
  },
  {
    id: 'mobile-terminal',
    title: 'Mobile Terminal & Termux',
    subtitle: 'Turn your phone into a pocket Unix environment and remote SSH client.',
    accentColor: 'blue',
  },
  {
    id: 'system-design',
    title: 'System Design & Architecture',
    subtitle: 'Model schemas, API contracts, and distributed systems on the go.',
    accentColor: 'green',
  },
  {
    id: 'offline-reading',
    title: 'Offline Reading & Comprehension',
    subtitle: 'Deep-read documentation, open-source modules, and postmortems.',
    accentColor: 'blue',
  },
  {
    id: 'consistency-habits',
    title: 'Consistency & Micro-Habits',
    subtitle: 'Short focused sprints and daily logs that compound over time.',
    accentColor: 'green',
  },
];

export const BUILTIN_TIPS: Tip[] = [
  {
    id: 'tip-1',
    categoryId: 'paper-engineering',
    title: 'Trace Algorithms by Hand',
    summary:
      'Use grid paper or a notebook to trace pointer movements, recursion stacks, and Big-O complexity step by step.',
    actionSteps: [
      'Pick a classic algorithm (binary search, BFS, or merge sort).',
      'Draw a state table with columns for each pointer and variable.',
      'Step through a 6-element edge-case input by hand without checking a compiler.',
    ],
    durationLabel: '20 min',
    xp: 50,
    keywords: ['paper', 'algorithm', 'tracing', 'big-o', 'whiteboard', 'dry run'],
  },
  {
    id: 'tip-2',
    categoryId: 'paper-engineering',
    title: 'Sketch Component & Data Flow Diagrams',
    summary:
      'Map out UI state trees, API boundaries, and event flows on paper before writing a single line of code.',
    actionSteps: [
      'Choose a feature you plan to build next on your laptop.',
      'Box each component or service and draw arrows labeled with exact payloads.',
      'Circle potential bottleneck states or missing loading/error transitions.',
    ],
    durationLabel: '15 min',
    xp: 50,
    keywords: ['paper', 'design', 'diagram', 'architecture', 'state', 'flow'],
  },
  {
    id: 'tip-3',
    categoryId: 'paper-engineering',
    title: 'Paper Rubber-Duck Bug Breakdown',
    summary:
      'Write down a stubborn bug from memory line by line to expose off-by-one errors and hidden assumptions.',
    actionSteps: [
      'Write the expected output at the top of a fresh page.',
      'List every transformation your data goes through in order.',
      'Question each invariant until the faulty assumption surfaces.',
    ],
    durationLabel: '15 min',
    xp: 50,
    keywords: ['paper', 'debugging', 'bug', 'rubber duck', 'logic'],
  },
  {
    id: 'tip-4',
    categoryId: 'mobile-terminal',
    title: 'Build a Termux Pocket Shell',
    summary:
      'Configure Termux on Android with git, zsh, neovim, and Python or Node so you always carry a real CLI.',
    actionSteps: [
      'Install Termux from F-Droid and run pkg update && pkg upgrade.',
      'Install git, neovim, tmux, and python in one setup script.',
      'Practice creating a directory, initializing git, and writing a quick script.',
    ],
    durationLabel: '25 min',
    xp: 50,
    keywords: ['termux', 'android', 'cli', 'shell', 'neovim', 'python', 'linux'],
  },
  {
    id: 'tip-5',
    categoryId: 'mobile-terminal',
    title: 'SSH Into Your Home Machine Safely',
    summary:
      'Pair Termux with Tailscale or mosh so you can review diffs, run test suites, and check logs from anywhere.',
    actionSteps: [
      'Generate an Ed25519 SSH key pair inside Termux.',
      'Configure ~/.ssh/config with short host aliases for one-tap connection.',
      'Test running git status and a lightweight test runner over mosh.',
    ],
    durationLabel: '20 min',
    xp: 50,
    keywords: ['termux', 'ssh', 'mosh', 'tailscale', 'remote', 'terminal'],
  },
  {
    id: 'tip-6',
    categoryId: 'mobile-terminal',
    title: 'Drill Git & Unix CLI Muscle Memory',
    summary:
      'Spend 15 minutes practicing grep, jq, awk, and interactive git rebase inside a disposable sandbox repo.',
    actionSteps: [
      'Initialize a throwaway git repo with 5 sample commits.',
      'Practice squashing two commits and inspecting diffs with git log -p.',
      'Write a one-line pipeline combining grep and sort on a sample log file.',
    ],
    durationLabel: '15 min',
    xp: 50,
    keywords: ['termux', 'git', 'cli', 'grep', 'awk', 'bash', 'rebase'],
  },
  {
    id: 'tip-7',
    categoryId: 'system-design',
    title: 'Deconstruct One Real App Daily',
    summary:
      'Pick an app on your phone—like Spotify, Uber, or Notion—and reverse-engineer its caching and sync layers.',
    actionSteps: [
      'Identify the core read/write ratio and offline requirements.',
      'Design the primary entities, cache invalidation strategy, and queue usage.',
      'Write down one trade-off between latency and consistency in your scratchpad.',
    ],
    durationLabel: '20 min',
    xp: 50,
    keywords: ['design', 'system design', 'architecture', 'cache', 'scaling'],
  },
  {
    id: 'tip-8',
    categoryId: 'system-design',
    title: 'Draft Database Schemas & Indexes',
    summary:
      'Model tables, foreign keys, and composite indexes in your scratchpad to sharpen SQL performance intuition.',
    actionSteps: [
      'Write out 3–4 tables for an invoicing, booking, or chat workflow.',
      'List the top 3 queries your UI will execute against those tables.',
      'Add the exact indexes needed to avoid full table scans.',
    ],
    durationLabel: '20 min',
    xp: 50,
    keywords: ['design', 'database', 'sql', 'schema', 'postgres', 'indexes'],
  },
  {
    id: 'tip-9',
    categoryId: 'system-design',
    title: 'Specify Clean API Contracts First',
    summary:
      'Author REST endpoint routes, status codes, and JSON request/response shapes before implementing handlers.',
    actionSteps: [
      'Pick one feature endpoint and define its HTTP method and path.',
      'Write out valid request JSON plus 400, 401, and 409 error shapes.',
      'Review field names for consistency and backward compatibility.',
    ],
    durationLabel: '15 min',
    xp: 50,
    keywords: ['design', 'api', 'rest', 'json', 'contracts', 'backend'],
  },
  {
    id: 'tip-10',
    categoryId: 'offline-reading',
    title: 'Read Official Docs Offline',
    summary:
      'Cache language docs locally with DevDocs or Zeal and read standard library internals for 20 focused minutes.',
    actionSteps: [
      'Open a standard library module you rely on daily (e.g., Promise, itertools, fs).',
      'Read its edge cases, error guarantees, and performance notes.',
      'Jot down one method or flag you never used before in your Notes.',
    ],
    durationLabel: '20 min',
    xp: 50,
    keywords: ['docs', 'reading', 'offline', 'documentation', 'stdlib', 'mdn'],
  },
  {
    id: 'tip-11',
    categoryId: 'offline-reading',
    title: 'Audit Open-Source Code on Mobile',
    summary:
      'Browse a respected open-source repository on your phone to study module boundaries and error handling.',
    actionSteps: [
      'Open a compact library (such as date-fns, zod, or httpx).',
      'Trace how a single public function validates inputs and delegates work.',
      'Note one clean naming or abstraction pattern you want to adopt.',
    ],
    durationLabel: '20 min',
    xp: 50,
    keywords: ['reading', 'open source', 'code review', 'patterns', 'github'],
  },
  {
    id: 'tip-12',
    categoryId: 'offline-reading',
    title: 'Distill Engineering Postmortems',
    summary:
      'Turn long engineering blog posts or outage reports into three crisp bullet takeaways in your scratchpad.',
    actionSteps: [
      'Read one architecture article or reliability postmortem.',
      'Summarize the root cause or core architectural insight in 2 sentences.',
      'Write one guardrail you can apply to your own projects.',
    ],
    durationLabel: '15 min',
    xp: 50,
    keywords: ['reading', 'blog', 'postmortem', 'notes', 'learning'],
  },
  {
    id: 'tip-13',
    categoryId: 'consistency-habits',
    title: 'Run a 25-Minute Do-Not-Disturb Sprint',
    summary:
      'Silence notifications, start the Focus Timer, and commit 25 uninterrupted minutes to one single technical topic.',
    actionSteps: [
      'Turn on Do Not Disturb mode on your phone.',
      'Open the Focus Timer tab and select your current mission.',
      'Stay strictly on one problem or doc page until the chime sounds.',
    ],
    durationLabel: '25 min',
    xp: 50,
    keywords: ['focus', 'pomodoro', 'timer', 'habit', 'consistency', 'deep work'],
  },
  {
    id: 'tip-14',
    categoryId: 'consistency-habits',
    title: 'Build a Pseudocode Backlog',
    summary:
      'Keep a ready-to-code queue of utility functions and UI logic written in pseudocode for your next laptop session.',
    actionSteps: [
      'Pick a small feature or refactor from your current project.',
      'Draft the function signatures and control flow in the Scratchpad.',
      'Mark open questions so you hit the ground running at your desk.',
    ],
    durationLabel: '15 min',
    xp: 50,
    keywords: ['pseudocode', 'notes', 'scratchpad', 'planning', 'backlog'],
  },
  {
    id: 'tip-15',
    categoryId: 'consistency-habits',
    title: 'Log Daily Micro-Wins',
    summary:
      'Record two honest sentences on what clicked today—daily micro-reps beat rare weekend marathons.',
    actionSteps: [
      'Open your Scratchpad before ending your study session.',
      'Write down one concept that became clearer and one next step for tomorrow.',
      'Keep your streak alive even on busy days with a 10-minute review.',
    ],
    durationLabel: '10 min',
    xp: 50,
    keywords: ['consistency', 'journal', 'habit', 'streak', 'reflection'],
  },
];

export const DEV_RANKS: DevRank[] = [
  { level: 1, title: 'Script Kiddie', minXp: 0 },
  { level: 2, title: 'Terminal Tinkerer', minXp: 100 },
  { level: 3, title: 'Syntax Apprentice', minXp: 225 },
  { level: 4, title: 'Debugger Scout', minXp: 375 },
  { level: 5, title: 'Junior Dev', minXp: 550 },
  { level: 6, title: 'Code Craftsman', minXp: 750 },
  { level: 7, title: 'Stack Builder', minXp: 1000 },
  { level: 8, title: 'Backend Tactician', minXp: 1300 },
  { level: 9, title: 'Senior Engineer', minXp: 1650 },
  { level: 10, title: 'System Architect', minXp: 2050 },
];

export const DEV_QUOTES: DevQuote[] = [
  {
    text: 'Simplicity is prerequisite for reliability.',
    author: 'Edsger W. Dijkstra',
    role: 'Computer Scientist',
  },
  {
    text: 'First, solve the problem. Then, write the code.',
    author: 'John Johnson',
    role: 'Software Engineer',
  },
  {
    text: 'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    author: 'Martin Fowler',
    role: 'Author & Architect',
  },
  {
    text: 'The most damaging phrase in the language is "It’s always been done this way."',
    author: 'Grace Hopper',
    role: 'Rear Admiral & Compiler Pioneer',
  },
  {
    text: 'Make it work, make it right, make it fast.',
    author: 'Kent Beck',
    role: 'Creator of Extreme Programming',
  },
  {
    text: 'Low-level programming is good for the programmer’s soul.',
    author: 'John Carmack',
    role: 'Systems & Graphics Engineer',
  },
  {
    text: 'Premature optimization is the root of all evil.',
    author: 'Donald Knuth',
    role: 'Author of The Art of Computer Programming',
  },
];

export function getRankForXp(xp: number): {
  current: DevRank;
  next: DevRank | null;
  progressPercent: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
} {
  let current = DEV_RANKS[0];
  let next: DevRank | null = DEV_RANKS[1] ?? null;

  for (let i = 0; i < DEV_RANKS.length; i++) {
    if (xp >= DEV_RANKS[i].minXp) {
      current = DEV_RANKS[i];
      next = DEV_RANKS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      current,
      next: null,
      progressPercent: 100,
      xpIntoLevel: xp - current.minXp,
      xpNeededForNext: 0,
    };
  }

  const span = next.minXp - current.minXp;
  const xpIntoLevel = xp - current.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpIntoLevel / span) * 100)));

  return {
    current,
    next,
    progressPercent,
    xpIntoLevel,
    xpNeededForNext: next.minXp - xp,
  };
}
