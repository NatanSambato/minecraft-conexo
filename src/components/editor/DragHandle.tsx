import type { useSortable } from "@dnd-kit/sortable";

type Sortable = ReturnType<typeof useSortable>;

interface DragHandleProps {
  attributes: Sortable["attributes"];
  listeners: Sortable["listeners"];
  icon: React.ReactNode;
}

/** The grip that drags a row of a SortableList */
export function DragHandle({ attributes, listeners, icon }: DragHandleProps) {
  return (
    <button
      {...attributes}
      {...listeners}
      tabIndex={-1}
      className="py-2 pl-2 pr-3 -my-2 -ml-2 -mr-3 cursor-grab active:cursor-grabbing touch-none text-white/70 hover:text-white"
      aria-label="Drag to reorder"
    >
      {icon}
    </button>
  );
}
