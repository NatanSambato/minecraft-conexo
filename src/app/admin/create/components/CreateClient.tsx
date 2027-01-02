"use client";

import PuzzleEditor from "@/components/editor/PuzzleEditor";
import { Puzzle, RegistryRow } from "@/types";

interface Prop {
  items: RegistryRow[];
  puzzles: Puzzle[];
}

export default function CreateClient({ items, puzzles }: Prop) {
  return (
    <PuzzleEditor
      mode="create"
      items={items}
      puzzles={puzzles}
      onSave={async ({ id, date, author, groups, oldDate }) => {
        const body = oldDate
          ? { action: "update", oldDate, entry: { id, date, author, groups } }
          : { action: "create", entry: { id, date, author, groups } };

        try {
          const res = await fetch("/api/admin/puzzles", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          if (!res.ok) {
            const data = await res.json().catch(() => null);
            throw new Error(data?.error ?? "Request failed.");
          }
        } catch (err) {
          alert(`Error saving puzzle: ${(err as Error).message}`);
          return false;
        }

        alert("Saved!");
        return true;
      }}
    />
  );
}
