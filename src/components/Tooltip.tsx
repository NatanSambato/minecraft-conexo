import type { TooltipPosition } from "@/hooks/useTooltip";

// Gap kept between the tooltip and the edges of the screen.
const EDGE = "8px";

interface Props {
  position: TooltipPosition;
  label: string;
  visible: boolean;
}

export default function Tooltip({ position, label, visible }: Props) {
  if (!visible) return null;

  const cleanLabel = label.replace(/\(.*?\)/g, "").trim();

  // In translate(), percentages are relative to the tooltip's own size.
  const { x, y, placement } = position;
  const left = placement === "above" ? `${x}px - 50%` : `${x + 12}px`;
  const top = placement === "above" ? `${y - 8}px - 100%` : `${y - 24}px`;

  return (
    <div
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        transform: `translate(clamp(${EDGE}, ${left}, 100vw - 100% - ${EDGE}), max(${EDGE}, ${top}))`,
      }}
      className="z-10 pointer-events-none w-max max-w-[calc(100vw-16px)]"
    >
      <div
        style={{
          border: "2px solid #2C0863",
          borderRadius: "2px",
          background: "rgba(16, 0, 16, 0.90)",
          boxShadow: "0 0 0 2px #000",
        }}
        className="px-1 py-1 [text-shadow:2px_2px_0_#3F3F3F]"
      >
        {cleanLabel}
      </div>
    </div>
  );
}
