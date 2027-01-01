import type { Metadata } from "next";
import Calendar from "./components/Calendar";
import Header from "@/components/Header";
import { getCalendarPuzzles } from "@/lib/puzzles";

export const metadata: Metadata = {
  title: "Minecraft Conexo — Archive",
  description: "Play all the previous Minecraft Conexo puzzles.",
};

export default async function ArchivePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date } = await searchParams;
  const puzzles = getCalendarPuzzles();

  return (
    <div className="flex flex-col items-center">
      <div className="flex flex-col gap-2 w-full max-w-xl">
        <Header returnLink="/" />

        <span className="flex justify-center font-bold text-lg xs:text-xl tracking-wider">
          ARCHIVE
        </span>

        <Calendar puzzles={puzzles} initialDate={date} />
      </div>
    </div>
  );
}
