import { useTooltip } from "@/hooks/useTooltip";
import TileImage from "./TileImage";
import Tooltip from "./Tooltip";

interface Props {
  label: string;
  image: string | null;
  isSelected?: boolean;
  isHinted?: boolean;
  groupHex?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export default function TileCard({
  label,
  image,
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
        <TileImage
          image={image}
          label={label}
          loading="eager"
          sizes="(max-width: 576px) 25vw, 144px"
        />

        {/* Hint Overlay*/}
        {isHinted && (
          <div
            className="absolute top-0 right-0 w-0 h-0"
            style={{
              borderTop: `30px solid ${groupHex}`,
              borderLeft: "30px solid transparent",
            }}
          />
        )}
      </Tag>

      {label && (
        <Tooltip position={position} label={label} visible={visible} />
      )}
    </>
  );
}
