"use client";

import { useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Group, Puzzle, RegistryRow } from "@/types";
import TileCard from "@/components/TileCard";
import PuzzleForm from "@/components/editor/PuzzleForm";
import SolvedGroup from "@/components/SolvedGroup";
import { Pencil, Trash2 } from "lucide-react";
import { buildItemInfo } from "@/lib/itemInfo";

function emptyGroups(): Group[] {
  return [
    { id: 1, color: "yellow", correlation: "", items: ["", "", "", ""] },
    { id: 2, color: "green", correlation: "", items: ["", "", "", ""] },
    { id: 3, color: "blue", correlation: "", items: ["", "", "", ""] },
    { id: 4, color: "purple", correlation: "", items: ["", "", "", ""] },
  ];
}

interface Props {
  mode?: "create" | "suggest";
  items: RegistryRow[];
  puzzles?: Puzzle[];
  /** Resolves to whether the puzzle was saved. If not, the form keeps its contents. */
  onSave?: (puzzle: {
    id: number | null;
    date: string;
    author: string;
    notes?: string;
    groups: Group[];
    oldDate: string | null;
  }) => Promise<boolean>;
}

export default function PuzzleEditor({ mode, items, puzzles, onSave }: Props) {
  const [groups, setGroups] = useState<Group[]>(emptyGroups());
  const [date, setDate] = useState("");
  const [oldDate, setOldDate] = useState<string | null>(null);
  const [author, setAuthor] = useState("");
  const [notes, setNotes] = useState("");
  const [id, setId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [showMissing, setShowMissing] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  const hasMissing = groups.some((g) =>
    [g.correlation, ...g.items].some((field) => !field.trim()),
  );

  // Reads the items prop, so the registry isn't downloaded a second time
  const lookup = useMemo(() => {
    const byName = new Map(items.map((item) => [item.name, item]));
    const byLowerName = new Map<string, RegistryRow>();
    for (const item of items) {
      const key = item.name.toLowerCase();
      if (!byLowerName.has(key)) byLowerName.set(key, item);
    }

    // Same matching order as getItem in lib/registry
    const find = (name: string) => {
      const key = name.toLowerCase();
      const row = byName.get(name) ?? byName.get(key) ?? byLowerName.get(key);
      return row ? { image: row.image, pageUrl: row.url } : null;
    };

    return (label: string) => buildItemInfo(label, find);
  }, [items]);

  const updateCorrelation = (gi: number, value: string) =>
    setGroups((prev) =>
      prev.map((g, i) => (i === gi ? { ...g, correlation: value } : g)),
    );

  const updateItem = (gi: number, ii: number, value: string) =>
    setGroups((prev) =>
      prev.map((g, i) => {
        if (i !== gi) return g;
        const next = [...g.items];
        next[ii] = value;
        return { ...g, items: next };
      }),
    );

  function handleReorderGroups(newGroups: Group[]) {
    setGroups(newGroups);
  }

  const handleReorderItems = (gi: number, newItems: string[]) => {
    setGroups((prev) =>
      prev.map((g, i) => (i === gi ? { ...g, items: newItems } : g)),
    );
  };

  const handleClearGroup = (gi: number) => {
    setGroups((prev) =>
      prev.map((g, i) =>
        i === gi ? { ...g, correlation: "", items: g.items.map(() => "") } : g,
      ),
    );
  };

  const handleRandomizeGroup = (gi: number) => {
    if (!puzzles || puzzles.length === 0) {
      alert("No previous puzzles to randomize from.");
      return;
    }

    const color = groups[gi].color;

    const candidates = puzzles
      .flatMap((p) => p.groups)
      .filter(
        (g) => g.color === color && g.items.some((item) => item.trim() != ""),
      );

    const choice = candidates[Math.floor(Math.random() * candidates.length)];

    setGroups((prev) =>
      prev.map((g, i) =>
        i === gi
          ? { ...g, correlation: choice.correlation, items: [...choice.items] }
          : g,
      ),
    );
  };

  const handleSave = async () => {
    if (!onSave) return;

    if (mode === "suggest" && hasMissing) {
      // Render the highlights first, so the first empty field can be focused
      flushSync(() => {
        setShowMissing(true);
        // Empty the fields with only spaces, to show their red placeholder
        const clearBlank = (field: string) => (field.trim() ? field : "");
        setGroups((prev) =>
          prev.map((g) => ({
            ...g,
            correlation: clearBlank(g.correlation),
            items: g.items.map(clearBlank),
          })),
        );
      });
      editorRef.current
        ?.querySelector<HTMLInputElement>('[aria-invalid="true"]')
        ?.focus();
      return;
    }

    setSaving(true);
    try {
      const saved = await onSave({ id, date, author, notes, groups, oldDate });
      if (saved) handleClear();
    } finally {
      setSaving(false);
    }
  };

  const handleImport = (json: string) => {
    try {
      const parsed = JSON.parse(json);

      if (Array.isArray(parsed)) {
        setGroups(parsed);
      } else {
        setGroups(parsed.groups ?? []);
        setAuthor(parsed.author ?? "");
        if (parsed.date) {
          setDate(parsed.date);
          setOldDate(parsed.date);
        }
        setNotes(parsed.notes ?? "");
        setId(parsed.id ?? null);
      }
    } catch {
      alert("Invalid JSON");
    }
  };

  const handleClear = () => {
    setGroups(emptyGroups());
    setDate("");
    setAuthor("");
    setNotes("");
    setId(null);
    setOldDate(null);
    setShowMissing(false);
  };

  const handleRandomize = () => {
    if (!puzzles || puzzles.length === 0) {
      alert("No previous puzzles to randomize from.");
      return;
    }

    const pool = puzzles.flatMap((p) =>
      p.groups.filter((g) => g.items.some((item) => item.trim() !== "")),
    );

    const colors = ["yellow", "green", "blue", "purple"];
    const newGroups = [];

    for (const color of colors) {
      const candidates = pool.filter((g) => g.color === color);
      const choice = candidates[Math.floor(Math.random() * candidates.length)];
      newGroups.push({ ...choice, id: newGroups.length + 1 });
    }

    setGroups(newGroups);
    setId(null);
    setOldDate(null);
  };

  return (
    <div
      ref={editorRef}
      className="flex flex-col items-center lg:flex-row lg:items-start justify-center gap-5 lg:gap-10 w-full max-w-7xl mx-auto px-2"
    >
      {/* Form */}
      <PuzzleForm
        mode={mode}
        groups={groups}
        items={items}
        lookup={lookup}
        puzzles={puzzles}
        date={date}
        author={author}
        notes={notes}
        id={id}
        showMissing={showMissing}
        onUpdateCorrelation={updateCorrelation}
        onUpdateItem={updateItem}
        onReorderGroups={handleReorderGroups}
        onReorderItems={handleReorderItems}
        onClearGroup={handleClearGroup}
        onRandomizeGroup={handleRandomizeGroup}
        onDateChange={setDate}
        onAuthorChange={setAuthor}
        onNotesChange={setNotes}
        onIdChange={setId}
        onImport={handleImport}
        onClear={handleClear}
        onRandomize={handleRandomize}
      />

      <div className="flex flex-col gap-3 w-full max-w-xl min-w-0">
        {/* Tile Grid - Preview */}
        <div className="grid grid-cols-4 gap-2 w-full max-w-xl">
          {groups.flatMap((g) =>
            g.items.map((label, i) => {
              const info = lookup(label);
              const url = info.pageUrl;

              return url ? (
                <a
                  key={`${g.id}-${i}`}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  draggable={false}
                  className="[-webkit-touch-callout:none]"
                >
                  <TileCard label={label} info={info} />
                </a>
              ) : (
                <TileCard
                  key={`${g.id}-${i}`}
                  label={label}
                  info={info}
                  disabled
                />
              );
            }),
          )}
        </div>

        {/* Save/Suggest button, as wide as the two middle columns of the preview */}
        <div className="grid grid-cols-4 gap-2 w-full max-w-xl">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="col-span-4 sm:col-span-2 sm:col-start-2 px-4 py-2 bg-white text-black rounded font-bold hover:bg-gray-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
          >
            {mode === "create" ? "Save" : "Suggest"} Puzzle
          </button>
          {showMissing && hasMissing && (
            <p role="alert" className="col-span-4 text-center text-sm text-red-400">
              Fill in the highlighted fields to suggest your puzzle
            </p>
          )}
        </div>

        {/* Lifetime puzzle groups */}
        {mode === "create" && puzzles && (
          <div className="flex flex-col gap-5 sm:gap-2 w-full mt-5 pl-6 pr-3 sm:px-0 lg:pr-3 xl:pr-0">
            {puzzles.map((puzzle) => (
              <div
                key={puzzle.id}
                className="grid grid-cols-2 sm:grid-cols-4 items-center gap-2 relative"
              >
                <div className="absolute -left-7 flex flex-col items-center gap-0.5">
                  {/* Date */}
                  <span className="text-[8px] shrink-0 text-gray-400">
                    {puzzle.date.slice(5)}
                  </span>
                  {/* Edit button */}
                  <button
                    type="button"
                    title="Edit puzzle"
                    onClick={() => {
                      handleImport(JSON.stringify(puzzle));
                      setOldDate(puzzle.date);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="cursor-pointer hover:opacity-80"
                  >
                    <Pencil size={10} />
                  </button>
                </div>

                {/* Delete button */}
                <div className="absolute -right-4 top-1/2 -translate-y-1/2">
                  <button
                    type="button"
                    title="Delete puzzle"
                    onClick={async () => {
                      if (!confirm(`Delete puzzle ${puzzle.date}?`)) return;
                      const res = await fetch("/api/admin/puzzles", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          action: "delete",
                          date: puzzle.date,
                        }),
                      });
                      if (res.ok) alert("Deleted!");
                      else alert("Error deleting puzzle");
                    }}
                    className="cursor-pointer hover:opacity-80"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>

                {puzzle.groups.map((group, gi) => (
                  <div key={`${puzzle.id}-${gi}`} className="min-w-0">
                    <SolvedGroup group={group} lookup={lookup} compact />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
