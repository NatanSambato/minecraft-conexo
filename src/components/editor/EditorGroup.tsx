import type { ItemLookup } from "@/lib/itemInfo";
import type { Group, RegistryRow } from "@/types";
import { DragHandle } from "@/components/editor/DragHandle";
import { EditorButton } from "@/components/editor/EditorButton";
import { EditorItem } from "@/components/editor/EditorItem";
import { SortableList } from "@/components/editor/SortableList";
import { getGroupColor } from "@/lib/gameUtils";
import { arrayMove, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Dices, Eraser, Grip } from "lucide-react";

interface EditorGroupProps {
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

/** One group of the puzzle form: its name and its 4 items */
export function EditorGroup({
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
}: EditorGroupProps) {
  const missingName = showMissing && !group.correlation.trim();

  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useSortable({ id: group.id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        opacity: isDragging ? 0.5 : 1,
      }}
      className={`flex flex-col gap-2 p-3 rounded-lg ${getGroupColor(group.color)}`}
    >
      {/* Group buttons, name and drag handle */}
      <div className="flex items-center justify-center gap-2">
        <div className="flex gap-1">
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
        <DragHandle
          attributes={attributes}
          listeners={listeners}
          icon={<Grip size={18} />}
        />
      </div>

      {/* Items */}
      <SortableList
        id={`items-${group.id}`}
        ids={group.items.map((_, i) => i)}
        onMove={(from, to) =>
          onReorderItems(gi, arrayMove(group.items, from, to))
        }
      >
        <div className="flex flex-col gap-2">
          {group.items.map((item, ii) => (
            <EditorItem
              key={ii}
              ii={ii}
              item={item}
              items={items}
              lookup={lookup}
              showMissing={showMissing}
              onChange={(v) => onUpdateItem(gi, ii, v)}
            />
          ))}
        </div>
      </SortableList>
    </div>
  );
}
