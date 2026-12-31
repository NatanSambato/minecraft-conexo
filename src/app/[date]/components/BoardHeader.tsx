"use client";

import useGameStore from "@/store/gameStore";
import type { Puzzle } from "@/types";
import { Lightbulb } from "lucide-react";

export default function BoardHeader({ puzzle }: { puzzle: Puzzle }) {
  // Until initGame runs, the store still holds the previous puzzle
  const isReady = useGameStore((state) => state.puzzle?.id === puzzle.id);
  const attempts = useGameStore((state) => (isReady ? state.attempts : 0));
  const hintsUsed = useGameStore((state) => (isReady ? state.hintsUsed : 0));
  const canHint = useGameStore((state) => isReady && state.canHint());
  const activateHint = useGameStore((state) => state.activateHint);

  return (
    <div className="flex items-center justify-between mb-2 short:mb-0 xs:pl-1.5 w-full text-xs xs:text-sm sm:text-base whitespace-nowrap">
      <div className="flex items-center gap-2 xs:gap-3 sm:gap-6">
        <span className="font-bold">{puzzle.date}</span>

        <span>
          ATTEMPTS:
          <span className="font-bold"> {attempts}</span>
        </span>

        <span>
          HINTS:
          <span className=" font-bold"> {hintsUsed}</span>
        </span>
      </div>

      <button
        disabled={!canHint}
        onClick={activateHint}
        className="
          flex items-center gap-1 py-1.5 short:py-0.5 xs:px-1.5 rounded-lg sm:mr-3 cursor-pointer
          hover:bg-white/10 transition-colors 
          disabled:pointer-events-none disabled:opacity-40
        "
      >
        <Lightbulb size={22} />
        <span>Hint</span>
      </button>
    </div>
  );
}
