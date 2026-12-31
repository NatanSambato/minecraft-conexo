import { useTooltip } from "@/hooks/useTooltip";
import TileImage from "./TileImage";
import type { ItemInfo } from "@/lib/itemInfo";
import Tooltip from "./Tooltip";

interface Props {
  label: string;
  info: ItemInfo;
  isSelected?: boolean;
  isHinted?: boolean;
  groupHex?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export default function TileCard({
  label,
  info,
  isSelected,
  isHinted,
  groupHex,
  disabled,
  onClick,
}: Props) {
  const { visible, position, handlers } = useTooltip();
  const Tag = onClick ? "button" : "div";

  return (
    <>
      <Tag
        onClick={onClick}
        {...handlers}
        disabled={disabled}
        className={`group
                  relative h-20 short:h-15 select-none [-webkit-touch-callout:none] flex items-center justify-center rounded-sm text-center leading-5 font-bold uppercase
                  ${isSelected ? "bg-amber-600" : "bg-stone-600"}
                  ${disabled ? "" : "cursor-pointer"}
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
        <Tooltip position={position} label={label} visible={visible} />
      )}
    </>
  );
}
