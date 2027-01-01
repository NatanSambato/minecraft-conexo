import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/Header";
import { getAllItems, loadRegistry } from "@/lib/registry";
import SuggestClient from "./components/SuggestClient";
import SuggestHeader from "./components/SuggestHeader";

export const metadata: Metadata = {
  title: "Minecraft Conexo — Suggest Puzzle",
  description: "Create your own Minecraft Conexo puzzle and suggest it.",
};

export default async function SuggestPage() {
  await loadRegistry();
  const items = getAllItems();
  return (
    <div>
      {/* Reading the URL in a client component keeps this page static */}
      <Suspense fallback={<Header returnLink="/" />}>
        <SuggestHeader />
      </Suspense>
      <h1 className="text-lg xs:text-xl font-semibold p-4 text-center">Suggest Puzzle</h1>
      <div className="flex justify-center">
        <SuggestClient items={items} />
      </div>
    </div>
  );
}
