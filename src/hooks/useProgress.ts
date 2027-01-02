import { useCallback } from "react";
import type { Puzzle, SavedProgress } from "../types/index";
import { wasOverhauled, puzzleContentMatches } from "@/lib/puzzleOverhauls";

const STORAGE_VERSION = 2;
export const PUZZLE_KEY_PREFIX = `v${STORAGE_VERSION}_puzzle_`;

export const buildKey = (puzzleId: number): string =>
  `${PUZZLE_KEY_PREFIX}${puzzleId}`;

export const loadProgressFromStorage = (
  puzzle: Puzzle,
): SavedProgress | null => {
  try {
    const raw = localStorage.getItem(buildKey(puzzle.id));
    if (!raw) return null;

    const saved = JSON.parse(raw) as SavedProgress;

    if (
      wasOverhauled(puzzle.id) &&
      !puzzleContentMatches(
        puzzle.groups.flatMap((g) => g.items),
        saved.itemLabels,
      )
    ) {
      localStorage.removeItem(buildKey(puzzle.id));
      return null;
    }

    return saved;
  } catch {
    return null;
  }
};
export const saveProgressToStorage = (
  puzzleId: number,
  progress: SavedProgress,
): void => {
  try {
    localStorage.setItem(buildKey(puzzleId), JSON.stringify(progress));
  } catch { }
};

/** Tile ids in the order the player last saw, or null if missing or unreadable. */
export const loadTileOrder = (puzzleId: number): string[] | null => {
  try {
    const raw = localStorage.getItem(`tile_order_${puzzleId}`);
    const order = raw ? JSON.parse(raw) : null;
    return Array.isArray(order) ? order : null;
  } catch {
    return null;
  }
};

export const saveTileOrder = (puzzleId: number, order: string[]): void => {
  try {
    localStorage.setItem(`tile_order_${puzzleId}`, JSON.stringify(order));
  } catch { }
};

export function useProgress(puzzle: Puzzle) {
  const loadProgress = useCallback(
    () => loadProgressFromStorage(puzzle),
    [puzzle],
  );
  const saveProgress = (progress: SavedProgress) =>
    saveProgressToStorage(puzzle.id, progress);
  return { loadProgress, saveProgress };
}
