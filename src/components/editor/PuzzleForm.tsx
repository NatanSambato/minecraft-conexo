import { Group, Puzzle, RegistryRow } from "@/types";
import type { ItemLookup } from "@/lib/itemInfo";
import { EditorButton } from "@/components/editor/EditorButton";
import { EditorGroup } from "@/components/editor/EditorGroup";
import { SortableList } from "@/components/editor/SortableList";
import { arrayMove } from "@dnd-kit/sortable";
import { BrushCleaning, ClipboardPaste, Dices } from "lucide-react";

const GROUP_COLORS = ["yellow", "green", "blue", "purple"] as const;

interface PuzzleFormProp {
  mode?: "create" | "suggest";
  groups: Group[];
  items: RegistryRow[];
  lookup: ItemLookup;
  puzzles?: Puzzle[];
  date: string;
  author?: string;
  notes?: string;
  id?: number | null;
  showMissing?: boolean; // highlight empty group fields
  onUpdateCorrelation: (gi: number, v: string) => void;
  onUpdateItem: (gi: number, ii: number, v: string) => void;
  onReorderGroups: (newGroups: Group[]) => void;
  onReorderItems: (gi: number, newItems: string[]) => void;
  onClearGroup: (gi: number) => void;
  onRandomizeGroup: (gi: number) => void;
  onDateChange: (v: string) => void;
  onAuthorChange: (v: string) => void;
  onNotesChange: (v: string) => void;
  onIdChange: (v: number | null) => void;
  onImport: (puzzle: string) => void;
  onClear: () => void;
  onRandomize: () => void;
}

export default function PuzzleForm({
  mode,
  groups,
  items,
  lookup,
  puzzles,
  date,
  author,
  notes,
  id,
  showMissing,
  onUpdateCorrelation,
  onUpdateItem,
  onReorderGroups,
  onReorderItems,
  onClearGroup,
  onRandomizeGroup,
  onDateChange,
  onAuthorChange,
  onNotesChange,
  onIdChange,
  onImport,
  onClear,
  onRandomize,
}: PuzzleFormProp) {
  const inputStyle: string = "bg-stone-900 px-2 py-1 font-bold rounded";

  // A group's id and color follow its position, from easiest to hardest
  function handleMoveGroup(from: number, to: number) {
    onReorderGroups(
      arrayMove(groups, from, to).map((g, i) => ({
        ...g,
        id: i + 1,
        color: GROUP_COLORS[i],
      })),
    );
  }

  const puzzleExists = puzzles && puzzles.some((p) => p.date === date);
  const idExists = puzzles && puzzles.some((p) => p.id === id);

  return (
    <div className="flex flex-col gap-4 w-full max-w-xl lg:w-md lg:shrink-0 relative">
      {/* Admin action buttons */}
      {mode === "create" && (
        <div className="flex gap-2 xl:absolute xl:-left-7 xl:top-0 xl:flex-col">
          <EditorButton
            title="Import from clipboard"
            icon={<ClipboardPaste size={14} />}
            onClick={async () => {
              const text = await navigator.clipboard.readText();
              onImport(text);
            }}
            className="bg-blue-800"
          />
          <EditorButton
            title="Clear"
            icon={<BrushCleaning size={14} />}
            onClick={onClear}
            className="bg-stone-500"
          />
          <EditorButton
            title="Randomize Puzzle"
            icon={<Dices size={14} />}
            onClick={onRandomize}
            className="bg-rose-500"
          />
        </div>
      )}

      {/* Date, author, id and imported notes */}
      {mode === "create" && (
        <div className="flex flex-col gap-2">
          <div className={`${inputStyle} flex flex-col gap-2`}>
            <div>
              {puzzleExists && (
                <span className="absolute pl-0.5 -top-5 text-sm text-red-400">
                  Editing Puzzle
                </span>
              )}
              <input
                type="date"
                value={date}
                className={`${puzzleExists ? "text-red-400" : ""}`}
                onChange={(e) => onDateChange(e.target.value)}
              />
            </div>

            <input
              value={author}
              placeholder="Author..."
              onChange={(e) => onAuthorChange(e.target.value)}
            />

            <input
              type="number"
              value={id ?? ""}
              placeholder="Id..."
              className={`${idExists ? "text-red-400" : ""}`}
              onChange={(e) =>
                onIdChange(e.target.value ? Number(e.target.value) : null)
              }
            />
          </div>

          {/* Notes of an imported suggestion */}
          {notes && (
            <textarea
              value={notes}
              readOnly
              aria-label="Notes"
              className={inputStyle}
              rows={4}
            />
          )}
        </div>
      )}

      {/* Groups input */}
      <SortableList
        id="groups"
        ids={groups.map((g) => g.id)}
        onMove={handleMoveGroup}
      >
        <div className="flex flex-col gap-3">
          {groups.map((group, gi) => (
            <EditorGroup
              key={group.id}
              group={group}
              gi={gi}
              items={items}
              lookup={lookup}
              showMissing={showMissing}
              onUpdateCorrelation={onUpdateCorrelation}
              onUpdateItem={onUpdateItem}
              onReorderItems={onReorderItems}
              onClearGroup={onClearGroup}
              onRandomizeGroup={
                mode === "create" ? onRandomizeGroup : undefined
              }
            />
          ))}
        </div>
      </SortableList>

      {/* Author and notes inputs */}
      {mode === "suggest" && (
        <div className="flex flex-col gap-2">
          <input
            value={author}
            placeholder="Author..."
            className={inputStyle}
            onChange={(e) => onAuthorChange(e.target.value)}
          />
          <textarea
            value={notes}
            placeholder="Notes..."
            className={inputStyle}
            onChange={(e) => onNotesChange(e.target.value)}
            rows={4}
          />
        </div>
      )}
    </div>
  );
}
