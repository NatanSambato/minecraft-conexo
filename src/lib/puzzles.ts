import path from "path";
import fs from "fs";
import type { CalendarPuzzle, Puzzle } from "@/types";
import { wasOverhauled } from "./puzzleOverhauls";
import { getTodaysDate } from "@/lib/gameUtils";

export const PUZZLES_DIR = path.join(
  process.cwd(),
  "src",
  "app",
  "data",
  "puzzles",
);

function getPuzzleFiles(): string[] {
  return fs
    .readdirSync(PUZZLES_DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f));
}

export function getAllPuzzles(): Puzzle[] {
  const files = getPuzzleFiles();

  const puzzles = files.map((f) => {
    const content = JSON.parse(
      fs.readFileSync(path.join(PUZZLES_DIR, f), "utf-8"),
    );
    return content;
  });

  const ids = puzzles.map((p) => p.id);
  const uniqueIds = new Set(ids);
  if (uniqueIds.size !== ids.length) {
    const duplicate = ids.find((id, i) => ids.indexOf(id) !== i);
    throw new Error(`Duplicate puzzle ID detected: ${duplicate}`);
  }

  return puzzles.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Puzzles for the archive calendar, safe to send to the browser: no answers,
 * and no future puzzles unless unreleased ones are enabled.
 */
export function getCalendarPuzzles(): CalendarPuzzle[] {
  const today = getTodaysDate();
  const showFuture = process.env.NEXT_PUBLIC_SHOW_UNRELEASED_PUZZLES === "true";

  return getAllPuzzles()
    .filter((p) => showFuture || p.date <= today)
    .map((p) => ({
      id: p.id,
      date: p.date,
      ...(wasOverhauled(p.id) && { items: p.groups.flatMap((g) => g.items) }),
    }));
}

export function getPuzzleByDate(date: string): Puzzle | null {
  const filePath = path.join(PUZZLES_DIR, `${date}.json`);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

/** Date of the most recent released puzzle, which may be older than today. */
export function getLatestPuzzleDate(): string | null {
  const today = getTodaysDate();
  const released = getPuzzleFiles()
    .map((f) => path.basename(f, ".json"))
    .filter((date) => date <= today)
    .sort();
  return released.at(-1) ?? null;
}

export function getPuzzlePath(date: string): string {
  return path.join(PUZZLES_DIR, `${date}.json`)
}