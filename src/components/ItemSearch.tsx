"use client";

import { getImage } from "@/lib/registry";
import { RegistryRow } from "@/types";
import Image from "next/image";
import { useMemo, useState } from "react";

interface ItemSearchProp {
  value: string;
  onChange: (v: string) => void;
  items: RegistryRow[];
  ii: number;
  invalid?: boolean;
}

export function ItemSearch({
  value,
  onChange,
  items,
  ii,
  invalid,
}: ItemSearchProp) {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(
    () =>
      value.length < 1
        ? []
        : items
            .filter((i) => i.name.toLowerCase().includes(value.toLowerCase()))
            .sort((a, b) => a.name.localeCompare(b.name))
            .slice(0, 20),
    [value, items],
  );

  const image = getImage(value);

  return (
    <div className="relative w-full">
      {/* Input field */}
      <input
        className={`w-full bg-stone-900 rounded py-1 pr-2 text-base lg:text-sm ${image ? "pl-10" : "pl-2"} ${invalid ? "placeholder:text-red-400" : ""}`}
        aria-invalid={invalid}
        value={value}
        placeholder={`Item ${ii + 1}`}
        onChange={(e) => {
          setOpen(true);
          onChange(e.target.value);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {/* Image of the filled item */}
      {image && (
        <div className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 pointer-events-none">
          <Image
            src={image}
            alt=""
            fill
            className="object-contain"
            unoptimized
          />
        </div>
      )}
      {/* Registry dropdown */}
      {open && filtered.length > 0 && (
        <ul className="absolute z-10 w-full bg-gray-800 border border-stone-800 rounded mt-1 max-h-48 overflow-y-auto">
          {filtered.map((item) => (
            <li
              key={item.name}
              className="flex items-center gap-2 px-2 py-1 hover:bg-white/10 transition-colors cursor-pointer text-sm"
              onMouseDown={() => {
                onChange(item.name);
                setOpen(false);
              }}
            >
              {item.image ? (
                <div className="relative w-6 h-6 shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
              ) : (
                <span className="text-red-500 px-2">X</span>
              )}
              {item.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
