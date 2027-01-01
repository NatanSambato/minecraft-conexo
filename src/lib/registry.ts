/**
 * src/lib/registry.ts
 *
 * Looks up items in registry.json. Use it from server code: importing it in a
 * client component sends the whole registry to the browser.
 *
 * Usage:
 *   import { getItem, getTranslation } from "@/lib/registry";
 *
 *   getItem("Honey Block")?.image;             // → "https://..." | null
 *   getTranslation("Honey Block", "pt");       // → "Bloco de Mel"
 */

import rawRegistryData from "@/app/data/registry.json";
import type { Registry, RegistryEntry, RegistryRow } from "@/types/index";

const registry = rawRegistryData as Registry;

/**
 * Get the full registry entry for an item.
 * Returns null if the item isn't in the registry.
 */
export function getItem(name: string): RegistryEntry | null {
  const entry =
    registry[name] ??
    registry[name.toLowerCase()] ??
    Object.entries(registry).find(
      ([k]) => k.toLowerCase() === name.toLowerCase(),
    )?.[1];
  // _meta is also in the registry map — guard against it
  if (!entry || typeof entry !== "object" || !("translations" in entry))
    return null;
  return entry as RegistryEntry;
}

/** Flatten the registry into rows for admin/debug views. */
export function getAllItems(): RegistryRow[] {
  return Object.entries(registry)
    .filter(
      ([key, val]) =>
        key !== "_meta" && typeof val === "object" && "translations" in val,
    )
    .map(([name, entry]) => {
      const e = entry as RegistryEntry;
      return {
        name,
        url: e.pageUrl ?? null,
        pt: e.translations?.pt ?? null,
        es: e.translations?.es ?? null,
        image: e.image ?? null,
        _manual: e._manual,
      };
    });
}

/**
 * Get the translated name for an item.
 * Falls back to the English name (the key itself) if no translation exists.
 */
export function getTranslation(name: string, lang: string): string {
  if (!lang || lang === "en") return name;
  return getItem(name)?.translations[lang] ?? name;
}
