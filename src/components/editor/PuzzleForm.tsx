import { Group, Puzzle, RegistryRow } from "@/types";
import type { ItemLookup } from "@/lib/itemInfo";
import { ItemSearch } from "@/components/editor/ItemSearch";
import { getGroupColor } from "@/lib/gameUtils";
import {
  BrushCleaning,
  ClipboardPaste,
  Dices,
  Eraser,
  Grip,
  GripVertical,
} from "lucide-react";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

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

interface SortableGroupProps {
  group: Group;
  gi: number;
  items: RegistryRow[];
  lookup: ItemLookup;
  showMissing?: boolean;
  onUpdateCorrelation: (gi: number, v: string) => void;
  onUpdateItem: (gi: number, ii: number, v: string) => void;
  onReorderItems: (gi: number, v: string[]) => void;
  onClearGroup: (gi: number) => void;
  onRandomizeGroup?: (gi: number) => void;
}

interface SortableItemProps {
  id: number;
  ii: number;
  gi: number;
  item: string;
  items: RegistryRow[];
  lookup: ItemLookup;
  showMissing?: boolean;
  onUpdateItem: (gi: number, ii: number, v: string) => void;
}

// ─── Sortable item card ──────────────────────────────────────────────────────

function SortableItemCard({
  id,
  ii,
  gi,
  item,
  items,
  lookup,
  showMissing,
  onUpdateItem,
}: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 w-full"
    >
      <ItemSearch
        value={item}
        onChange={(v) => {
          const match = items.find(
            (item) => item.name.toLowerCase() === v.toLowerCase(),
          );

          onUpdateItem(gi, ii, match ? match.name : v);
        }}
        items={items}
        image={lookup(item).image}
        ii={ii}
        invalid={showMissing && !item.trim()}
      />
      <button
        {...attributes}
        {...listeners}
        tabIndex={-1}
        className="py-2 pl-2 pr-3 -my-2 -ml-2 -mr-3 cursor-grab active:cursor-grabbing touch-none text-white/70 hover:text-white"
        aria-label="Drag to reorder"
      >
        <GripVertical size={18} />
      </button>
    </div>
  );
}

// ─── Sortable group card ──────────────────────────────────────────────────────

function SortableGroupCard({
  group,
  gi,
  items,
  lookup,
  showMissing,
  onUpdateCorrelation,
  onUpdateItem,
  onReorderItems,
  onClearGroup,
  onRandomizeGroup,
}: SortableGroupProps) {
  const missingName = showMissing && !group.correlation.trim();

  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useSortable({ id: group.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const sensors = useSensors(useSensor(PointerSensor));

  function handleItemDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = active.id as number;
    const newIndex = over.id as number;

    const reordered = arrayMove(group.items, oldIndex, newIndex);
    onReorderItems(gi, reordered);
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-col gap-2 p-3 rounded-lg ${getGroupColor(group.color)}`}
    >
      {/* Correlation input */}
      <div className="flex items-center justify-center gap-2">
        <div className="flex gap-1">
          {/* Clear Group button */}
          <EditorButton
            title="Clear Group"
            icon={<Eraser size={16} />}
            onClick={() => onClearGroup(gi)}
          />
          {onRandomizeGroup && (
            <EditorButton
              title="Randomize Group"
              icon={<Dices size={16} />}
              onClick={() => onRandomizeGroup(gi)}
            />
          )}
        </div>

        <input
          className={`w-full bg-stone-900 rounded px-2 py-1 font-bold ${missingName ? "placeholder:text-red-400" : ""}`}
          aria-invalid={missingName}
          placeholder={`Group ${gi + 1}`}
          value={group.correlation}
          onChange={(e) => onUpdateCorrelation(gi, e.target.value)}
        />
        <button
          {...attributes}
          {...listeners}
          tabIndex={-1}
          className="py-2 pl-2 pr-3 -my-2 -ml-2 -mr-3 cursor-grab active:cursor-grabbing touch-none text-white/70 hover:text-white"
          aria-label="Drag to reorder"
        >
          <Grip size={18} />
        </button>
      </div>

      {/* Item input */}
      <DndContext
        id={`items-${group.id}`}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleItemDragEnd}
      >
        <SortableContext
          items={group.items.map((_, i) => i)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-2">
            {group.items.map((item, ii) => (
              <SortableItemCard
                key={ii}
                id={ii}
                ii={ii}
                gi={gi}
                item={item}
                items={items}
                lookup={lookup}
                showMissing={showMissing}
                onUpdateItem={onUpdateItem}
              ></SortableItemCard>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

// ─── EditorButton ───────────────────────────────────────────────────────────────

function EditorButton({
  icon,
  title,
  onClick,
  className,
}: {
  icon: React.ReactNode;
  title: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`p-1 rounded text-white hover:opacity-80 cursor-pointer ${className}`}
    >
      {icon}
    </button>
  );
}

// ─── Main form ────────────────────────────────────────────────────────────────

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

  const sensors = useSensors(useSensor(PointerSensor));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = groups.findIndex((g) => g.id === active.id);
    const newIndex = groups.findIndex((g) => g.id === over.id);

    const reordered = arrayMove(groups, oldIndex, newIndex).map((g, i) => ({
      ...g,
      id: i + 1,
      color: GROUP_COLORS[i],
    }));

    onReorderGroups(reordered);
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
      <DndContext
        id="groups"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={groups.map((g) => g.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-3">
            {groups.map((group, gi) => (
              <SortableGroupCard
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
              ></SortableGroupCard>
            ))}
          </div>
        </SortableContext>
      </DndContext>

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
