import React, { useMemo, useState } from 'react';
import { NotebookPen, Plus, Search, Trash2, X } from 'lucide-react';
import { DevPocketState, StandaloneNote, Tip } from '../types';

interface NotesViewProps {
  state: DevPocketState;
  allTips: Tip[];
  onOpenTipScratchpad: (tip: Tip) => void;
  onAddStandaloneNote: (title: string, content: string) => void;
  onUpdateStandaloneNote: (id: string, title: string, content: string) => void;
  onDeleteStandaloneNote: (id: string) => void;
}

export const NotesView: React.FC<NotesViewProps> = ({
  state,
  allTips,
  onOpenTipScratchpad,
  onAddStandaloneNote,
  onUpdateStandaloneNote,
  onDeleteStandaloneNote,
}) => {
  const [search, setSearch] = useState('');
  const [editingStandalone, setEditingStandalone] = useState<StandaloneNote | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');

  const tipNoteEntries = useMemo(() => {
    const entries: { tip: Tip; content: string; updatedAt: string }[] = [];
    for (const [tipId, note] of Object.entries(state.notesByTipId)) {
      const tip = allTips.find((t) => t.id === tipId);
      if (tip && note.content.trim()) {
        entries.push({ tip, content: note.content, updatedAt: note.updatedAt });
      }
    }
    return entries.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [state.notesByTipId, allTips]);

  const query = search.trim().toLowerCase();

  const filteredStandalone = useMemo(() => {
    if (!query) return state.standaloneNotes;
    return state.standaloneNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(query) ||
        n.content.toLowerCase().includes(query)
    );
  }, [state.standaloneNotes, query]);

  const filteredTipNotes = useMemo(() => {
    if (!query) return tipNoteEntries;
    return tipNoteEntries.filter(
      (entry) =>
        entry.tip.title.toLowerCase().includes(query) ||
        entry.content.toLowerCase().includes(query)
    );
  }, [tipNoteEntries, query]);

  const openNewEditor = () => {
    setEditingStandalone(null);
    setDraftTitle('');
    setDraftContent('');
    setIsCreating(true);
  };

  const openEditStandalone = (note: StandaloneNote) => {
    setIsCreating(false);
    setEditingStandalone(note);
    setDraftTitle(note.title);
    setDraftContent(note.content);
  };

  const handleSaveEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() && !draftContent.trim()) return;
    if (editingStandalone) {
      onUpdateStandaloneNote(editingStandalone.id, draftTitle, draftContent);
      setEditingStandalone(null);
    } else {
      onAddStandaloneNote(draftTitle, draftContent);
      setIsCreating(false);
    }
  };

  const totalCount = state.standaloneNotes.length + tipNoteEntries.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-50">
            Scratchpad & Notes
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Pseudocode drafts, blog takeaways, and tip notes saved offline ({totalCount})
          </p>
        </div>

        <button
          type="button"
          onClick={openNewEditor}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#38bdf8] px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-[#38bdf8]/90 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>New Scratchpad</span>
        </button>
      </div>

      {/* Inline Editor when creating or editing standalone note */}
      {(isCreating || editingStandalone) && (
        <form
          onSubmit={handleSaveEditor}
          className="rounded-2xl border border-[#38bdf8]/40 bg-slate-900 p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-100">
              {editingStandalone ? 'Edit Scratchpad Note' : 'New Scratchpad Note'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditingStandalone(null);
              }}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100"
              aria-label="Close note editor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <input
            type="text"
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            placeholder="Title (e.g. Binary Search Edge Cases)"
            className="h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
          />

          <textarea
            rows={6}
            value={draftContent}
            onChange={(e) => setDraftContent(e.target.value)}
            placeholder="Write pseudocode, API schemas, or takeaways..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 font-mono text-xs sm:text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
          />

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditingStandalone(null);
              }}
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
        </form>
      )}

      {/* Search */}
      {totalCount > 0 && (
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your pseudocode and notes..."
            aria-label="Search notes"
            className="h-11 w-full rounded-xl border border-slate-800 bg-slate-900 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[#38bdf8] focus:outline-none"
          />
        </div>
      )}

      {/* Empty State */}
      {totalCount === 0 && !isCreating ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
          <NotebookPen className="mx-auto h-8 w-8 text-slate-500" />
          <h3 className="mt-3 text-base font-semibold text-slate-100">
            Your pocket scratchpad is empty
          </h3>
          <p className="mt-1.5 max-w-md mx-auto text-sm text-slate-400">
            Tap Scratchpad on any developer tip or create a standalone note to draft pseudocode while away from your laptop.
          </p>
          <button
            type="button"
            onClick={openNewEditor}
            className="mt-5 min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#38bdf8] px-5 text-sm font-semibold text-slate-950 hover:bg-[#38bdf8]/90"
          >
            <Plus className="h-4 w-4" />
            <span>Write First Note</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredStandalone.map((note) => (
            <article
              key={note.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-medium text-[#38bdf8]">
                      Quick Scratchpad
                    </span>
                    <h3 className="mt-0.5 text-base font-semibold text-slate-100">
                      {note.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteStandaloneNote(note.id)}
                    aria-label={`Delete ${note.title}`}
                    className="flex min-h-[40px] min-w-[40px] -mr-2 -mt-1 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-800 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-slate-950/70 p-3 font-mono text-xs leading-relaxed text-slate-300 max-h-44 overflow-y-auto">
                  {note.content}
                </pre>
              </div>

              <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs text-slate-500">
                <span className="font-mono">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={() => openEditStandalone(note)}
                  className="min-h-[36px] px-2 font-medium text-[#38bdf8] hover:underline"
                >
                  Edit Note
                </button>
              </div>
            </article>
          ))}

          {filteredTipNotes.map(({ tip, content, updatedAt }) => (
            <article
              key={tip.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-5"
            >
              <div>
                <span className="text-xs font-medium text-[#22c55e]">
                  Tip Note
                </span>
                <h3 className="mt-0.5 text-base font-semibold text-slate-100">
                  {tip.title}
                </h3>
                <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-slate-950/70 p-3 font-mono text-xs leading-relaxed text-slate-300 max-h-44 overflow-y-auto">
                  {content}
                </pre>
              </div>

              <div className="mt-4 flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs text-slate-500">
                <span className="font-mono">
                  {new Date(updatedAt).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenTipScratchpad(tip)}
                  className="min-h-[36px] px-2 font-medium text-[#38bdf8] hover:underline"
                >
                  Open Scratchpad
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
