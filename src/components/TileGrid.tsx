import {
  DndContext,
  DragEndEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { LONG_PRESS_MS, MOVE_TOLERANCE_PX } from "@/hooks/useTooltip";

interface TileGridProps {
  /** Must be stable, or the server and client markup won't match */
  id: string;
  /** Called with the ids of the dragged tile and the one it was dropped on */
  onSwap: (tileId: string, otherId: string) => void;
  /** TileCards, each with its own id */
  children: React.ReactNode;
}

/**
 * Releasing a drag can fire a click, which must not select the tile or open its
 * link. Keyboard clicks have a detail of 0 and always go through.
 */
function ignoreClicksUntilNextPress() {
  const ignore = (e: MouseEvent) => {
    if (e.detail === 0) return;
    e.preventDefault();
    e.stopPropagation();
  };
  window.addEventListener("click", ignore, true);
  window.addEventListener(
    "pointerdown",
    () => window.removeEventListener("click", ignore, true),
    { capture: true, once: true },
  );
}

/** The 4-column board. Dropping a tile on another one swaps the two */
export default function TileGrid({ id, onSwap, children }: TileGridProps) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // Starts together with the tooltip, so a swipe still scrolls the page
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: LONG_PRESS_MS,
        tolerance: MOVE_TOLERANCE_PX,
      },
    }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    onSwap(String(active.id), String(over.id));
  }

  return (
    <DndContext
      id={id}
      sensors={sensors}
      autoScroll={false}
      onDragStart={ignoreClicksUntilNextPress}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-4 gap-2 w-full">{children}</div>
    </DndContext>
  );
}
