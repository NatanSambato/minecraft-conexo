"use client";

import { DayPicker } from "react-day-picker";
import { useRouter } from "next/navigation";
import type { CalendarPuzzle, SavedProgress } from "@/types";
import { getProgress } from "@/lib/utils";
import { useEffect, useState } from "react";
import { buildKey } from "@/hooks/useProgress";
import { puzzleContentMatches, wasOverhauled } from "@/lib/puzzleOverhauls";

const toDate = (dateStr: string) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
};

interface CalendarProps {
  puzzles: CalendarPuzzle[];
  initialDate?: string;
}

export default function Calendar({ puzzles, initialDate }: CalendarProps) {
  const router = useRouter();

  const [progress, setProgress] = useState<Record<string, SavedProgress>>({});

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(getProgress());
  }, []);

  const puzzleDays = puzzles.map((p) => toDate(p.date));

  const todayStr = new Date().toISOString().split("T")[0]; // "2026-04-23"
  const todayDate = toDate(todayStr);
  const puzzleDateStrs = puzzles.map((p) => p.date);
  const availableStrs = puzzleDateStrs.filter((d) => d <= todayStr);
  const futureStrs = puzzleDateStrs.filter((d) => d > todayStr);

  const showFuture = process.env.NEXT_PUBLIC_SHOW_UNRELEASED_PUZZLES === "true";

  // Months the player can open, as sorted "YYYY-MM" strings
  const puzzleMonths = [
    ...new Set(
      (showFuture ? puzzleDateStrs : availableStrs).map((d) => d.slice(0, 7)),
    ),
  ];
  const latestMonth =
    availableStrs.at(-1)?.slice(0, 7) ?? puzzleMonths[0] ?? todayStr.slice(0, 7);

  const [month, setMonth] = useState(() => {
    const requested = initialDate?.slice(0, 7);
    return requested && puzzleMonths.includes(requested)
      ? requested
      : latestMonth;
  });

  // The arrows move one month at a time, so skip over months without puzzles
  const handleMonthChange = (date: Date) => {
    const target = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const next =
      target > month
        ? puzzleMonths.find((m) => m >= target)
        : puzzleMonths.findLast((m) => m <= target);
    if (next) setMonth(next);
  };

  const isStale = (p: CalendarPuzzle) => {
    const saved = progress[buildKey(p.id)];
    if (!saved) return false;
    return (
      wasOverhauled(p.id) &&
      !puzzleContentMatches(p.items ?? [], saved.itemLabels)
    );
  };

  const wonDays = puzzles
    .filter((p) => progress[buildKey(p.id)]?.status === "won" && !isStale(p))
    .map((p) => toDate(p.date));

  const playingDays = puzzles
    .filter(
      (p) => progress[buildKey(p.id)]?.status === "playing" && !isStale(p),
    )
    .map((p) => toDate(p.date));

  const handleDayClick = (day: Date) => {
    const dateStr = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    if (puzzles.some((p) => p.date === dateStr)) {
      router.push(`/${dateStr}`);
    }
  };

  return (
    <DayPicker
      mode="single"
      showOutsideDays={false}
      month={toDate(`${month}-01`)}
      onMonthChange={handleMonthChange}
      startMonth={toDate(`${puzzleMonths[0] ?? month}-01`)}
      endMonth={toDate(`${puzzleMonths.at(-1) ?? month}-01`)}
      modifiers={{
        available: availableStrs.map(toDate),
        future: futureStrs.map(toDate),
        won: wonDays,
        playing: playingDays,
        todayAvailable: puzzleDays.filter(
          (d) =>
            d.getDate() === todayDate.getDate() &&
            d.getMonth() === todayDate.getMonth() &&
            d.getFullYear() === todayDate.getFullYear(),
        ),
      }}
      modifiersClassNames={{
        available: "font-bold text-white",
        won: "[&_button]:bg-green-500",
        playing: "[&_button]:bg-yellow-400",
        future: showFuture ? "font-bold text-white" : "",
        outside: "[&_button]:bg-transparent opacity-0 pointer-events-none",
      }}
      disabled={(date) => {
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
        const isFuture = showFuture ? false : dateStr > todayStr;
        return !puzzleDateStrs.includes(dateStr) || isFuture;
      }}
      onDayClick={handleDayClick}
      classNames={{
        root: "relative w-full px-4",
        months: "w-full",
        month: "w-full relative flex flex-col",
        month_caption: "flex items-center justify-center h-10 mb-2 text-base xs:text-lg",
        caption_label: "text-white font-bold",
        nav: "absolute top-0 left-0 right-0 flex items-center justify-between h-10 z-10 mx-5 ",
        button_previous:
          "p-2 hover:bg-white/10 rounded-full transition-colors [&_svg]:fill-white cursor-pointer aria-disabled:opacity-30 aria-disabled:hover:bg-transparent aria-disabled:cursor-default",
        button_next:
          "p-2 hover:bg-white/10 rounded-full transition-colors [&_svg]:fill-white cursor-pointer aria-disabled:opacity-30 aria-disabled:hover:bg-transparent aria-disabled:cursor-default",
        month_grid: "w-full table-fixed",
        weekdays: "w-full",
        weekday: "text-center font-bold text-white pb-2",
        week: "w-full",
        day: "text-center py-1 group",
        day_button:
          "w-full max-w-12 aspect-square mx-auto flex items-center justify-center rounded-full hover:bg-white/10 transition-colors cursor-pointer",
        selected: "",
        disabled: "pointer-events-none text-olive-400 opacity-60",
      }}
    />
  );
}
