import { MOVE_TOLERANCE_PX, useTooltip } from "@/hooks/useTooltip";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useCallback } from "react";
import TileImage from "./TileImage";
import type { ItemInfo } from "@/lib/itemInfo";
import Tooltip from "./Tooltip";

interface Props {
  /** Identifies the tile when it is dragged. Unique in its TileGrid */
  id: string;
  label: string;
  info: ItemInfo;
  isSelected?: boolean;
  isHinted?: boolean;
  groupHex?: string;
  disabled?: boolean;
  onClick?: () => void;
}

/** A tile of a TileGrid, which can be dragged onto another one */
export default function TileCard({
  id,
  label,
  info,
  isSelected,
  isHinted,
  groupHex,
  disabled,
  onClick,
}: Props) {
  const { visible, position, handlers } = useTooltip();
  const {
    listeners,
    setNodeRef: setDragRef,
    transform,
    isDragging,
  } = useDraggable({ id });
  const { setNodeRef: setDropRef, isOver } = useDroppable({ id });
  const setRefs = useCallback(
    (node: HTMLElement | null) => {
      setDragRef(node);
      setDropRef(node);
    },
    [setDragRef, setDropRef],
  );

  const hasMoved =
    transform !== null &&
    Math.hypot(transform.x, transform.y) > MOVE_TOLERANCE_PX;
  const Tag = onClick ? "button" : "div";

  return (
    <>
      <Tag
        ref={setRefs}
        onClick={onClick}
        {...handlers}
        {...listeners}
        style={{ transform: CSS.Translate.toString(transform) }}
        disabled={disabled}
        className={`group
                  relative h-20 short:h-15 select-none [-webkit-touch-callout:none] flex items-center justify-center rounded-sm text-center leading-5 font-bold uppercase
                  ${isSelected ? "bg-amber-600" : "bg-stone-600"}
                  ${isDragging ? "z-10 cursor-grabbing shadow-lg shadow-black" : disabled ? "" : "cursor-pointer"}
                  ${isOver && !isDragging ? "ring-2 ring-white" : ""}
              `}
      >
        {/* Extra room around the image on phones held upright */}
        <div className="absolute inset-1 sm:inset-0 short:inset-0">
          <TileImage
            info={info}
            label={label}
            loading="eager"
            sizes="(max-width: 576px) 25vw, 144px"
          />
        </div>

        {/* Hint Overlay*/}
        {isHinted && (
          <div
            className="absolute top-0 right-0 size-5 sm:size-7.5 short:size-5.5 [clip-path:polygon(0_0,100%_0,100%_100%)]"
            style={{ backgroundColor: groupHex }}
          />
        )}
      </Tag>

      {label && (
        <Tooltip position={position} label={label} visible={visible && !hasMoved} />
      )}
    </>
  );
}
