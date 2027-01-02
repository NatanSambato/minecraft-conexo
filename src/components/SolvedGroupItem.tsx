import TileImage from "@/components/TileImage";
import Tooltip from "@/components/Tooltip";
import { useTooltip } from "@/hooks/useTooltip";
import type { ItemInfo } from "@/lib/itemInfo";

export function SolvedGroupItem({
  info,
  label,
  size = 35,
}: {
  info: ItemInfo;
  label: string;
  size?: number;
}) {
  const { visible, position, handlers } = useTooltip();
  const url = info.pageUrl;
  // The smaller items on Create's past puzzles have no room for two lines
  const wrapName = size >= 35;

  return (
    <div
      {...handlers}
      style={{ width: size, height: size }}
      className="relative overflow-visible select-none [-webkit-touch-callout:none]"
    >
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          draggable={false}
        >
          <TileImage
            info={info}
            label={label}
            loading="lazy"
            sizes={`${size}px`}
            compact
            wrapName={wrapName}
          />
        </a>
      ) : (
        <TileImage
          info={info}
          label={label}
          loading="lazy"
          sizes={`${size}px`}
          compact
          wrapName={wrapName}
        />
      )}

      <Tooltip position={position} label={label} visible={visible} />
    </div>
  );
}
