"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Named } from "@/lib/types";

/** Active entries for dropdowns (cities, job types, industries). */
export function useOptions(endpoint: string) {
  const [items, setItems] = useState<Named[]>([]);
  useEffect(() => {
    api<{ items: Named[] }>(endpoint + "?all=true").then(r => setItems(r.items)).catch(() => setItems([]));
  }, [endpoint]);
  return items;
}
