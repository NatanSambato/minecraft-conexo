import {
  closestCenter,
  DndContext,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

interface SortableListProps {
  /** Must be stable, or the server and client markup won't match */
  id: string;
  /** Ids of the rows, in display order. Each row passes its own to useSortable */
  ids: number[];
  /** Called with the old and new index of the dragged row */
  onMove: (from: number, to: number) => void;
  children: React.ReactNode;
}

/** A vertical list whose rows can be dragged to reorder */
export function SortableList({ id, ids, onMove, children }: SortableListProps) {
  const sensors = useSensors(useSensor(PointerSensor));

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    onMove(ids.indexOf(Number(active.id)), ids.indexOf(Number(over.id)));
  }

  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}
