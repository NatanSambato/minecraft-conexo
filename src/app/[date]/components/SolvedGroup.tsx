import { getGroupColor } from "@/lib/gameUtils";
import { getImage } from "@/lib/registry";
import type { Group } from "@/types";
import { SolvedGroupItem } from "./SolvedGroupItem";
import { memo } from "react";

// Longest correlation that fits on one line on a 320px wide phone
const MAX_ONE_LINE_LENGTH = 35;

export default memo(function SolvedGroup({
  group,
  compact,
}: {
  group: Group;
  compact?: boolean;
}) {
  const bgColor = getGroupColor(group.color);
  const images = group.items.map((item) => getImage(item));
  const isLong = !compact && group.correlation.length > MAX_ONE_LINE_LENGTH;

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-lg ${bgColor}
        ${compact ? "p-0.5 px-1" : "p-1.5 h-20 short:p-1 short:h-15"}
      `}
    >
      <span
        className={`font-bold leading-tight truncate w-full block text-center
          ${compact ? "text-xs" : "text-base short:leading-none"}
          ${isLong ? "max-sm:text-sm max-sm:leading-[1.1] max-sm:line-clamp-2 max-sm:whitespace-normal max-sm:text-balance" : ""}
        `}
        title={group.correlation}
      >
        {group.correlation}
      </span>
      <div
        className={`flex shrink-0 max-w-full ${compact ? "gap-1 mt-0.5" : "gap-3 xs:gap-5 mt-1 short:mt-0"} ${isLong ? "max-sm:mt-0.5" : ""}`}
      >
        {images.map((image, i) => (
          <SolvedGroupItem
            key={group.items[i] || i}
            image={image}
            label={group.items[i]}
            size={compact ? 27 : 35}
          />
        ))}
      </div>
    </div>
  );
});
