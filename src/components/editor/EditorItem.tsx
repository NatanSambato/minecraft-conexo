import type { ItemLookup } from "@/lib/itemInfo";
import type { RegistryRow } from "@/types";
import { ItemSearch } from "@/components/editor/ItemSearch";
import { DragHandle } from "@/components/editor/DragHandle";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

interface EditorItemProps {
  /** Position in the group, also used as the drag id */
  ii: number;
  item: string;
  items: RegistryRow[];
  lookup: ItemLookup;
  showMissing?: boolean;
  onChange: (v: string) => void;
}

/** One item field of a group in the puzzle form */
export function EditorItem({
  ii,
  item,
  items,
  lookup,
  showMissing,
  onChange,
}: EditorItemProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useSortable({ id: ii });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        opacity: isDragging ? 0.5 : 1,
      }}
      className="flex items-center gap-2 w-full"
    >
      <ItemSearch
        value={item}
        onChange={(v) => {
          const match = items.find(
            (item) => item.name.toLowerCase() === v.toLowerCase(),
          );

          onChange(match ? match.name : v);
        }}
        items={items}
        image={lookup(item).image}
        ii={ii}
        invalid={showMissing && !item.trim()}
      />
      <DragHandle
        attributes={attributes}
        listeners={listeners}
        icon={<GripVertical size={18} />}
      />
    </div>
  );
}
