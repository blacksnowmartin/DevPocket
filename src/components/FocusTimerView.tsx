import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BellOff, CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';
import { FOCUS_SESSION_XP } from '../hooks/useDevPocketStore';
import { Tip } from '../types';

interface FocusTimerViewProps {
  allTips: Tip[];
  linkedTipId: string | null;
  onSelectLinkedTip: (tipId: string | null) => void;
  focusSessionsCount: number;
  focusMinutesTotal: number;
  onCompleteSession: (minutes: number) => void;
}

const PRESETS = [
  { id: '15m', label: '15 min', minutes: 15 },
  { id: '25m', label: '25 min', minutes: 25 },
  { id: '45m', label: '45 min', minutes: 45 },
  { id: '5m', label: '5m Break', minutes: 5 },
] as const;

function playOfflineCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.46);
    });
  } catch {
    // Audio playback may be blocked if no user gesture occurred
  }
}

export const FocusTimerView: React.FC<FocusTimerViewProps> = ({
  allTips,
  linkedTipId,
  onSelectLinkedTip,
  focusSessionsCount,
  focusMinutesTotal,
  onCompleteSession,
}) => {
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [justFinished, setJustFinished] = useState(false);

  const endTimestampRef = useRef<number | null>(null);

  const totalSeconds = selectedMinutes * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;

  // Accurate timestamp-based countdown so phone sleep/tab switch doesn't drift
  useEffect(() => {
    if (!isRunning) return;

    endTimestampRef.current = Date.now() + secondsLeft * 1000;

    const interval = window.setInterval(() => {
      if (!endTimestampRef.current) return;
      const remaining = Math.max(0, Math.ceil((endTimestampRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        window.clearInterval(interval);
        setIsRunning(false);
        setJustFinished(true);
        playOfflineCompletionChime();
        if (selectedMinutes >= 15) {
          onCompleteSession(selectedMinutes);
        }
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [isRunning, selectedMinutes, onCompleteSession]);

  const handleSelectPreset = (minutes: number) => {
    setIsRunning(false);
    setJustFinished(false);
    setSelectedMinutes(minutes);
    setSecondsLeft(minutes * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setJustFinished(false);
    setSecondsLeft(selectedMinutes * 60);
  };

  const handleToggleRun = () => {
    setJustFinished(false);
    if (secondsLeft === 0) {
      setSecondsLeft(selectedMinutes * 60);
    }
    setIsRunning((prev) => !prev);
  };

  const formattedTime = useMemo(() => {
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }, [secondsLeft]);

  const radius = 108;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - progress);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Main Timer Card */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 lg:col-span-7 flex flex-col items-center">
        <div className="w-full flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-50">Offline Focus Timer</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Complete a 15m+ sprint to earn +{FOCUS_SESSION_XP} XP
            </p>
          </div>

          <div
            role="group"
            aria-label="Timer duration presets"
            className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950/60 p-1"
          >
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.minutes)}
                className={`min-h-[36px] rounded-lg px-2.5 text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                  selectedMinutes === preset.minutes
                    ? 'bg-slate-800 text-slate-50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Circular SVG Ring */}
        <div className="relative my-8 flex items-center justify-center">
          <svg
            className="h-64 w-64 -rotate-90 transform"
            viewBox="0 0 240 240"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="#1e293b"
              strokeWidth="10"
            />
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke={selectedMinutes === 5 ? '#38bdf8' : '#22c55e'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeOffset}
              className="transition-all duration-300"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-5xl font-bold tracking-tight text-slate-50 tabular-nums">
              {formattedTime}
            </span>
            <span className="mt-2 text-xs font-medium text-slate-400">
              {isRunning
                ? 'Deep focus in progress'
                : justFinished
                ? 'Session complete'
                : selectedMinutes === 5
                ? 'Short recharge break'
                : 'Ready when you are'}
            </span>
          </div>
        </div>

        {justFinished && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#22c55e]/40 bg-[#22c55e]/15 px-4 py-2.5 text-sm font-medium text-[#22c55e]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              {selectedMinutes >= 15
                ? `Sprint logged! +${FOCUS_SESSION_XP} XP added to your rank.`
                : 'Break complete. Ready for the next sprint.'}
            </span>
          </div>
        )}

        {/* Controls */}
        <div className="flex w-full max-w-xs items-center gap-3">
          <button
            type="button"
            onClick={handleToggleRun}
            className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold transition-transform active:scale-[0.98] ${
              isRunning
                ? 'border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                : 'bg-[#22c55e] text-slate-950 hover:bg-[#22c55e]/90'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>{secondsLeft < totalSeconds && secondsLeft > 0 ? 'Resume' : 'Start Focus'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset timer"
            className="min-h-[48px] min-w-[48px] inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/70 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Right Column: Mission Link & DND Checklist */}
      <div className="space-y-6 lg:col-span-5">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 sm:p-6">
          <label
            htmlFor="focus-tip-select"
            className="block text-sm font-semibold text-slate-100"
          >
            Focus Target (Optional)
          </label>
          <p className="mt-1 text-xs text-slate-400">
            Attach a specific tip or algorithm goal to this study block.
          </p>
          <select
            id="focus-tip-select"
            value={linkedTipId ?? ''}
            onChange={(e) => onSelectLinkedTip(e.target.value || null)}
            className="mt-3 h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-100 focus:border-[#38bdf8] focus:outline-none"
          >
            <option value="">Free Study / Paper Practice</option>
            {allTips.map((tip) => (
              <option key={tip.id} value={tip.id}>
                {tip.title}
              </option>
            ))}
          </select>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-800/80 pt-4">
            <div>
              <span className="text-xs text-slate-400">Completed Sprints</span>
              <p className="mt-1 font-mono text-xl font-bold text-slate-50 tabular-nums">
                {focusSessionsCount}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-400">Total Focus Time</span>
              <p className="mt-1 font-mono text-xl font-bold text-[#38bdf8] tabular-nums">
                {focusMinutesTotal}m
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-100">
            <BellOff className="h-4 w-4 text-[#38bdf8]" />
            <span>No-Laptop Sprint Ritual</span>
          </div>
          <ol className="mt-3 space-y-2.5 text-xs sm:text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-slate-500 pt-0.5">01.</span>
              <span>Switch your phone to Do Not Disturb mode.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-slate-500 pt-0.5">02.</span>
              <span>Grab a pen, pocket notebook, or open cached docs.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="font-mono text-xs text-slate-500 pt-0.5">03.</span>
              <span>Capture your pseudocode takeaways in My Notes afterward.</span>
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
};
