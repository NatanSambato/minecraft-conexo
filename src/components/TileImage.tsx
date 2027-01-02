import type { ItemInfo } from "@/lib/itemInfo";
import { isItemAnEnchantment } from "@/lib/enchantments";
import Image from "next/image";

interface Props {
  label: string;
  info: ItemInfo;
  loading: "lazy" | "eager";
  sizes?: string;
  compact?: boolean;
  /** Lets a compact enchantment name take two lines, wider than the image */
  wrapName?: boolean;
}

export default function TileImage({
  label,
  info,
  loading,
  sizes,
  compact,
  wrapName,
}: Props) {
  const isWaxed = label.startsWith("Waxed ");
  const { image, effectIcon } = info;
  const isArrow = label.startsWith("Arrow of");
  const isEnchantment = isItemAnEnchantment(label);

  const getFontSize = (label: string) => {
    if (label.length > 24) return compact ? "text-[8px]" : "text-xs";
    if (label.length > 14) return compact ? "text-[10px]" : "text-sm";
    if (label.length > 8) return compact ? "text-[12px]" : "text-base";
    return compact ? "text-[14px]" : "text-lg";
  };

  const getEnchantmentStyle = (label: string) => {
    const isLong = label.length >= 18;
    // Too wide for the usual sizes, and a single word can't wrap
    const isLongWord = label.length > 12 && !label.includes(" ");

    if (compact && wrapName)
      return `-mx-1.5 self-stretch text-balance leading-none ${isLongWord ? "text-[6px]" : "text-[8px]"}`;
    if (compact)
      return `whitespace-nowrap ${isLong ? "text-[6px]" : "text-[8px]"}`;

    const phoneSize = isLongWord
      ? "max-sm:text-[8px]"
      : label.length > 8
        ? "max-sm:text-[10px]"
        : "";
    return `sm:whitespace-nowrap text-balance max-sm:leading-tight ${isLong ? "text-[10px]" : "text-sm"} ${phoneSize}`;
  };

  return (
    <>
      {/* Image */}
      {image && (
        <div className="absolute inset-1">
          <Image
            src={image}
            alt={label}
            fill
            sizes={sizes}
            unoptimized={image?.endsWith(".gif") ?? false}
            loading={loading}
            className="object-contain pointer-events-none"
          />
        </div>
      )}

      {/* Text Placeholder */}
      {label && !image && !isEnchantment && (
        <div
          className={`absolute inset-1 flex items-center justify-center ${getFontSize(label)}`}
        >
          <span className={`leading-tight text-center w-full`}>{label}</span>
          <span className={`absolute top-1 right-3 text-amber-400`}>⚠</span>
        </div>
      )}

      {/* Enchantments Overlay */}
      {isEnchantment && (
        <div className="absolute inset-0 flex flex-col items-center">
          <div className="relative w-full flex-1 min-h-0">
            <Image
              src="/images/tile-overlays/enchantments-overlay.gif"
              alt=""
              fill
              sizes={sizes}
              unoptimized
              className="object-contain pointer-events-none shrink-0 pt-0.5"
            />
          </div>
          <span
            className={`pointer-events-none text-center ${getEnchantmentStyle(label)}`}
          >
            {label}
          </span>
        </div>
      )}

      {/* Wax Overlay */}
      {isWaxed && (
        <div className={`absolute ${compact ? "inset-0.75" : "inset-0"}`}>
          <Image
            src="/images/tile-overlays/wax-effect-overlay.png"
            alt="waxed"
            fill
            sizes={sizes}
            className="object-contain pointer-events-none"
          />
        </div>
      )}

      {/* Potion && Arrows Effect Overlay */}
      {effectIcon && (
        <div
          className={`absolute ${
            compact
              ? `w-2.5 h-2.5 ${isArrow ? "bottom-0.5 right-0" : "top-1 -right-px"}`
              : `w-5 h-5 ${isArrow ? "bottom-1.5 right-0.5 sm:right-3.5 short:right-6" : "top-1.5 right-1 sm:right-6 short:right-8.5"}`
          }`}
        >
          <Image
            src={effectIcon}
            alt=""
            fill
            sizes={sizes}
            className="object-contain pointer-events-none"
          />
        </div>
      )}
    </>
  );
}
