// store/gameStore.js
import { create } from "zustand";
import type { Tile, Group, Puzzle, GameStatus, SavedProgress } from "@/types";
import {
  loadTileOrder,
  saveProgressToStorage,
  saveTileOrder,
} from "@/hooks/useProgress";

const GROUP_SIZE = 4;

interface GameState {
  puzzle: Puzzle | null;
  tiles: Tile[];
  solvedGroups: Group[];
  selected: string[];
  attempts: number;
  hintsUsed: number;
  hintedGroups: Record<number, string[]>;
  status: GameStatus;
  initGame: (puzzle: Puzzle, savedProgress?: SavedProgress | null) => void;
  toggleTile: (tileId: string) => void;
  swapTiles: (tileId: string, otherId: string) => void;
  submitSelection: () => void;
  activateHint: () => void;
  canHint: () => boolean;
  saveProgress: () => void;
}

const useGameStore = create<GameState>((set, get) => ({
  // --- STATE ---
  puzzle: null,
  tiles: [], // [{ id, label, groupId }]
  solvedGroups: [], // [{ id, correlation, color, items }]
  selected: [], // tile ids, max 4
  attempts: 0,
  hintsUsed: 0,
  hintedGroups: {},
  status: "playing", // 'playing' | 'won'

  // --- ACTIONS ---

  initGame: (puzzle, savedProgress) => {
    const allTiles = puzzle.groups.flatMap((g) =>
      g.items.map((label, i) => ({
        id: `${g.id}-${i}`,
        label,
        groupId: g.id,
      })),
    );

    const savedTiles = [...new Set(loadTileOrder(puzzle.id))]
      .map((id) => allTiles.find((t) => t.id === id))
      .filter((t): t is Tile => t !== undefined);

    // Shuffle again if the saved order is missing, corrupted or incomplete
    const orderedTiles =
      savedTiles.length === allTiles.length
        ? savedTiles
        : allTiles.sort(() => Math.random() - 0.5);

    saveTileOrder(puzzle.id, orderedTiles.map((t) => t.id));

    // Saves keep a copy of each solved group, whose items may have been renamed since
    const solvedGroups = (savedProgress?.solvedGroups ?? []).map(
      (saved) => puzzle.groups.find((g) => g.id === saved.id) ?? saved,
    );

    set({
      puzzle,
      tiles: orderedTiles,
      solvedGroups,
      attempts: savedProgress?.attempts ?? 0,
      hintsUsed: savedProgress?.hintsUsed ?? 0,
      hintedGroups: savedProgress?.hintedGroups ?? {},
      status: savedProgress?.status ?? "playing",
      selected: [],
    });
  },

  toggleTile: (tileId) => {
    const { selected } = get();

    // Deselect if already selected
    if (selected.includes(tileId)) {
      return set({ selected: selected.filter((id) => id !== tileId) });
    }

    // Ignore if already 4 selected
    if (selected.length >= GROUP_SIZE) return;

    const newSelected = [...selected, tileId];
    set({ selected: newSelected });

    if (newSelected.length === GROUP_SIZE) {
      get().submitSelection();
    }
  },

  swapTiles: (tileId, otherId) => {
    const { puzzle, tiles } = get();
    const from = tiles.findIndex((t) => t.id === tileId);
    const to = tiles.findIndex((t) => t.id === otherId);
    if (!puzzle || from === -1 || to === -1) return;

    const swapped = [...tiles];
    [swapped[from], swapped[to]] = [swapped[to], swapped[from]];
    set({ tiles: swapped });

    // Only the order: saving progress would mark an untouched puzzle as started
    saveTileOrder(puzzle.id, swapped.map((t) => t.id));
  },

  submitSelection: () => {
    const { selected, tiles, solvedGroups, attempts, puzzle } = get();
    if (!puzzle) return;

    // Increase Attempts
    const newAttempts = attempts + 1;

    // Find which group all 4 selected tiles belong to
    const selectedTiles = tiles.filter((t) => selected.includes(t.id));
    const groupIds = [...new Set(selectedTiles.map((t) => t.groupId))];
    const isCorrect = groupIds.length === 1;

    if (isCorrect) {
      const solvedGroup = puzzle.groups.find((g) => g.id === groupIds[0]);
      if (!solvedGroup) return;
      const newSolved = [...solvedGroups, solvedGroup];
      const hasWon = newSolved.length === puzzle.groups.length;

      set({
        attempts: newAttempts,
        solvedGroups: newSolved,
        selected: [],
        status: hasWon ? "won" : "playing",
      });

      get().saveProgress();
      return;
    }

    // Wrong guess
    set({ attempts: newAttempts, selected: [] });
    get().saveProgress();
  },

  activateHint: () => {
    const { puzzle, solvedGroups, hintsUsed, hintedGroups, tiles } = get();

    if (!get().canHint()) return;

    const unsolvedGroups = puzzle!.groups.filter(
      (g) => !solvedGroups.some((sg) => sg.id === g.id),
    );
    const newHintedGroups = { ...hintedGroups };
    const partialGroup = unsolvedGroups.find(
      (g) => hintedGroups[g.id] && hintedGroups[g.id].length < 3,
    );

    if (partialGroup) {
      const alreadyHinted = hintedGroups[partialGroup.id];
      const candidates = tiles.filter(
        (t) => t.groupId === partialGroup.id && !alreadyHinted.includes(t.id),
      );
      const picked = candidates[Math.floor(Math.random() * candidates.length)];

      newHintedGroups[partialGroup.id] = [...alreadyHinted, picked.id];
    } else {
      const unhintedGroup = unsolvedGroups.filter((g) => !hintedGroups[g.id]);
      const groupToHint = unhintedGroup[0];
      const candidates = tiles.filter((t) => t.groupId === groupToHint.id);
      const shuffled = [...candidates].sort(() => Math.random() - 0.5);
      const picked = shuffled.slice(0, 2).map((t) => t.id);

      newHintedGroups[groupToHint.id] = picked;
    }

    set({
      hintedGroups: newHintedGroups,
      hintsUsed: hintsUsed + 1,
      selected: [],
    });

    get().saveProgress();
  },

  canHint: () => {
    const { puzzle, solvedGroups, hintedGroups } = get();
    if (!puzzle) return false;

    const unsolvedGroups = puzzle.groups.filter(
      (g) => !solvedGroups.some((sg) => sg.id === g.id),
    );
    if (unsolvedGroups.length === 0) return false;

    const partialGroup = unsolvedGroups.find(
      (g) => hintedGroups[g.id] && hintedGroups[g.id].length < 3,
    );
    if (partialGroup) return true;

    const unhintedGroup = unsolvedGroups.filter((g) => !hintedGroups[g.id]);
    return unhintedGroup.length > 0;
  },

  saveProgress: () => {
    const {
      status,
      solvedGroups,
      attempts,
      hintsUsed,
      hintedGroups,
      puzzle,
      tiles,
    } = get();
    if (!puzzle) return;
    saveProgressToStorage(puzzle.id, {
      status,
      solvedGroups,
      attempts,
      hintsUsed,
      hintedGroups,
      tileOrder: tiles.map((t) => t.id),
      itemLabels: tiles.map((t) => t.label),
    });
  },
}));

export default useGameStore;
