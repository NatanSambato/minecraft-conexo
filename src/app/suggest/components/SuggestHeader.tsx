"use client";

import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";

/** Goes back to the puzzle in `?date=`, or to the home page without a valid one. */
export default function SuggestHeader() {
  const searchParams = useSearchParams();
  const date = searchParams.get("date");
  const key = searchParams.get("key");

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return <Header returnLink="/" />;
  }

  const query = key ? `?key=${encodeURIComponent(key)}` : "";
  return <Header returnLink={`/${date}${query}`} />;
}
