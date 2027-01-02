"use client";

import useGameStore from "@/store/gameStore";
import type { Group, Puzzle, Tile as TileType } from "@/types";
import { useCallback, useEffect } from "react";
import SolvedGroup from "@/components/SolvedGroup";
import TileGrid from "@/components/TileGrid";
import Tile from "./Tile";
import BoardHeader from "./BoardHeader";
import Header from "@/components/Header";
import { useProgress } from "@/hooks/useProgress";
import { NO_INFO, type ItemInfo } from "@/lib/itemInfo";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const NO_TILES: TileType[] = [];
const NO_GROUPS: Group[] = [];

interface BoardProps {
  puzzle: Puzzle;
  items: Record<string, ItemInfo>;
}

export default function Board({ puzzle, items }: BoardProps) {
  const previewKey = useSearchParams().get("key");
  const { loadProgress } = useProgress(puzzle);
  // The store still holds the previous puzzle until initGame runs, and items
  // only covers this one
  const tiles = useGameStore((state) =>
    state.puzzle?.id === puzzle.id ? state.tiles : NO_TILES,
  );
  const solvedGroups = useGameStore((state) =>
    state.puzzle?.id === puzzle.id ? state.solvedGroups : NO_GROUPS,
  );

  const swapTiles = useGameStore((state) => state.swapTiles);

  const lookup = useCallback(
    (label: string) => items[label] ?? NO_INFO,
    [items],
  );

  const solvedTiles = solvedGroups.flatMap((g) =>
    tiles.filter((t) => t.groupId === g.id).map((t) => t.id),
  );

  const remainingTiles = tiles.filter((t) => !solvedTiles.includes(t.id));

  useEffect(() => {
    const saved = loadProgress();
    useGameStore.getState().initGame(puzzle, saved);
  }, [puzzle, loadProgress]);

  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-col gap-2 w-full max-w-148 px-2">
        <Header returnLink={`/archive?date=${puzzle.date}`} />

        <BoardHeader puzzle={puzzle} />

        {solvedGroups.map((group) => (
          <SolvedGroup key={group.id} group={group} lookup={lookup} />
        ))}

        <TileGrid id="board" onSwap={swapTiles}>
          {remainingTiles.map((tile) => (
            <Tile
              key={tile.id}
              tile={tile}
              info={lookup(tile.label)}
              disabled={solvedGroups.some((g) => g.id === tile.groupId)}
            />
          ))}
        </TileGrid>

        {/* Author credit. The negative margin cancels the body's bottom padding */}
        <div className="pt-13 short:pt-0 short:-mt-1 short:-mb-9 text-center">
          <Link
            href={{
              pathname: "/suggest",
              query: {
                date: puzzle.date,
                ...(previewKey && { key: previewKey }),
              },
            }}
            className="hover:bg-white/10 rounded-lg p-1.5 short:py-0.5"
            title="Suggest a game"
          >
            <span className="text-sm">Submitted by: </span>
            <span className="text-base font-bold">{puzzle.author}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
