"use client";

import { getGroupHex } from "@/lib/gameUtils";
import useGameStore from "@/store/gameStore";
import type { Tile } from "@/types";
import type { ItemInfo } from "@/lib/itemInfo";
import TileCard from "@/components/TileCard";

interface TileProps {
  tile: Tile;
  info: ItemInfo;
  disabled?: boolean;
}

export default function Tile({ tile, info, disabled }: TileProps) {
  const toggleTile = useGameStore((state) => state.toggleTile);
  const selected = useGameStore((state) => state.selected);
  const isHinted = useGameStore((state) =>
    Object.values(state.hintedGroups).flat().includes(tile.id),
  );
  const groupHex = useGameStore((state) => {
    const group = state.puzzle?.groups.find((g) => g.id === tile.groupId);
    return group ? getGroupHex(group.color) : "#57534e";
  });

  const isSelected = selected.includes(tile.id);

  const handleClick = () => {
    if (disabled) return;
    toggleTile(tile.id);
  };

  return (
    <TileCard
      id={tile.id}
      label={tile.label}
      info={info}
      isSelected={isSelected}
      isHinted={isHinted}
      groupHex={groupHex}
      disabled={disabled}
      onClick={handleClick}
    />
  );
}
