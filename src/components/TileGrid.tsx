import {
  DndContext,
  DragEndEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useRef } from "react";
import { LONG_PRESS_MS, MOVE_TOLERANCE_PX } from "@/hooks/useTooltip";

// Shorter than the tooltip's long press, so dragging on touch feels responsive
const TOUCH_DRAG_DELAY_MS = 200;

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
    // The short delay lets a swipe scroll the page
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: TOUCH_DRAG_DELAY_MS,
        tolerance: MOVE_TOLERANCE_PX,
      },
    }),
  );

  const dragStartedAt = useRef(0);

  function handleDragStart() {
    dragStartedAt.current = performance.now();
    ignoreClicksUntilNextPress();
  }

  function handleDragEnd({ active, over, delta, activatorEvent }: DragEndEvent) {
    // A touch that never moved and ended before the tooltip is only a slow tap
    const isTap =
      activatorEvent.type === "touchstart" &&
      Math.hypot(delta.x, delta.y) <= MOVE_TOLERANCE_PX &&
      performance.now() - dragStartedAt.current <
        LONG_PRESS_MS - TOUCH_DRAG_DELAY_MS;
    if (isTap) {
      const { target } = activatorEvent;
      // dnd kit blocks every click for 50ms after a drag
      setTimeout(() => target instanceof HTMLElement && target.click(), 50);
      return;
    }

    if (!over || active.id === over.id) return;
    onSwap(String(active.id), String(over.id));
  }

  return (
    <DndContext
      id={id}
      sensors={sensors}
      autoScroll={false}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-4 gap-2 w-full">{children}</div>
    </DndContext>
  );
}
