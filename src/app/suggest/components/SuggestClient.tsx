"use client";

import PuzzleEditor from "@/components/editor/PuzzleEditor";
import { RegistryRow } from "@/types";

export default function SuggestClient({ items }: { items: RegistryRow[] }) {
  return (
    <PuzzleEditor
      mode="suggest"
      items={items}
      onSave={async ({ author, groups, notes }) => {
        const form = new FormData();
        form.append(
          "entry.1759404553",
          JSON.stringify({
            author: author.trim() || "Anonymous",
            groups,
            notes,
          }),
        );
        try {
          // no-cors hides the response, so this only catches a failed request
          await fetch(
            "https://docs.google.com/forms/d/e/1FAIpQLScC1ApKFLM8CTWbz5NX4K7_81Ybo7EcEap5PSkuY0IVnuXfSA/formResponse",
            {
              method: "POST",
              body: form,
              mode: "no-cors",
            },
          );
        } catch {
          alert(
            "Your suggestion could not be sent. Check your connection and try again.",
          );
          return false;
        }

        alert("Suggestion submitted!");
        return true;
      }}
    />
  );
}
