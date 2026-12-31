"use client";

import useGameStore from "@/store/gameStore";
import { Puzzle } from "@/types";
import { useEffect } from "react";
import SolvedGroup from "./SolvedGroup";
import Tile from "./Tile";
import BoardHeader from "./BoardHeader";
import Header from "@/components/Header";
import { useProgress } from "@/hooks/useProgress";
import { loadRegistry } from "@/lib/registry";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

await loadRegistry();

export default function Board({ puzzle }: { puzzle: Puzzle }) {
  const previewKey = useSearchParams().get("key");
  const { loadProgress } = useProgress(puzzle);
  const tiles = useGameStore((state) => state.tiles);
  const solvedGroups = useGameStore((state) => state.solvedGroups);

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

        <BoardHeader dateTitle={puzzle.date} />

        {solvedGroups.map((group) => (
          <SolvedGroup key={group.id} group={group} />
        ))}

        <div className="grid grid-cols-4 gap-2">
          {remainingTiles.map((tile) => (
            <Tile
              key={tile.id}
              tile={tile}
              disabled={solvedGroups.some((g) => g.id === tile.groupId)}
            />
          ))}
        </div>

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
