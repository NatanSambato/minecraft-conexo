import { getEffectKey } from "@/lib/effectIcons";

/** What a tile needs from the registry. Safe to import in client components. */
export interface ItemInfo {
  image: string | null;
  pageUrl: string | null;
  effectIcon: string | null;
}

export type ItemLookup = (label: string) => ItemInfo;

export const NO_INFO: ItemInfo = {
  image: null,
  pageUrl: null,
  effectIcon: null,
};

type FindItem = (name: string) => Pick<ItemInfo, "image" | "pageUrl"> | null;

export function buildItemInfo(label: string, find: FindItem): ItemInfo {
  const item = find(label);
  const effectKey = getEffectKey(label);

  return {
    image: item?.image ?? null,
    pageUrl: item?.pageUrl ?? null,
    effectIcon: effectKey ? (find(effectKey)?.image ?? null) : null,
  };
}
