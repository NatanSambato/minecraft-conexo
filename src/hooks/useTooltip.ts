import { useEffect, useRef, useState } from "react";

export const LONG_PRESS_MS = 400;
// How far a finger may drift before the press counts as a scroll or swipe.
export const MOVE_TOLERANCE_PX = 10;

export type TooltipPosition = {
  x: number;
  y: number;
  /** "cursor" sits beside the mouse; "above" is centered over the pressed item. */
  placement: "cursor" | "above";
};

type TooltipHandlers = Pick<
  React.HTMLAttributes<HTMLElement>,
  | "onPointerEnter"
  | "onPointerLeave"
  | "onPointerMove"
  | "onPointerDown"
  | "onPointerUp"
  | "onPointerCancel"
  | "onContextMenu"
  | "onClickCapture"
>;

/** Shows a tooltip on mouse hover, or while an item is pressed and held on touch. */
export function useTooltip() {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<TooltipPosition>({
    x: 0,
    y: 0,
    placement: "cursor",
  });

  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pressStart = useRef({ x: 0, y: 0 });
  const isTouch = useRef(false);
  const longPressed = useRef(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const hide = () => {
    clearTimeout(timer.current);
    setVisible(false);
  };

  const followCursor = (e: React.PointerEvent) =>
    setPosition({ x: e.clientX, y: e.clientY, placement: "cursor" });

  const handlers: TooltipHandlers = {
    onPointerEnter: (e) => {
      if (e.pointerType !== "mouse") return;
      followCursor(e);
      setVisible(true);
    },
    onPointerMove: (e) => {
      if (e.pointerType === "mouse") {
        followCursor(e);
        return;
      }
      const distance = Math.hypot(
        e.clientX - pressStart.current.x,
        e.clientY - pressStart.current.y,
      );
      if (distance > MOVE_TOLERANCE_PX) clearTimeout(timer.current);
    },
    onPointerDown: (e) => {
      isTouch.current = e.pointerType !== "mouse";
      longPressed.current = false;
      if (!isTouch.current) return;

      const element = e.currentTarget;
      pressStart.current = { x: e.clientX, y: e.clientY };
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const rect = element.getBoundingClientRect();
        longPressed.current = true;
        setPosition({
          x: rect.left + rect.width / 2,
          y: rect.top,
          placement: "above",
        });
        setVisible(true);
      }, LONG_PRESS_MS);
    },
    onPointerUp: (e) => {
      if (e.pointerType !== "mouse") hide();
    },
    onPointerCancel: hide,
    onPointerLeave: hide,
    // Holding a finger down would otherwise open the browser's own menu.
    onContextMenu: (e) => {
      if (isTouch.current) e.preventDefault();
    },
    // Releasing a long press fires a click, which must not select the tile or
    // open the link. Keyboard clicks have a detail of 0 and always go through.
    onClickCapture: (e) => {
      if (!longPressed.current || e.detail === 0) return;
      longPressed.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };

  return { visible, position, handlers };
}
