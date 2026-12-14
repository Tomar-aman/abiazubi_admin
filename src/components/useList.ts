"use client";
import { useEffect, useState } from "react";
import { api, qs, errMsg } from "@/lib/api";
import type { Page } from "@/lib/types";

type Data<T> = Page<T> & { loginUrl?: string };

/** Server-side paged list with search / status / trash filters. Changing a filter goes back to page 1. */
export function useList<T>(endpoint: string, extra: Record<string, unknown> = {}) {
  const [page, setPage] = useState(0);
  const [limit, setLimitState] = useState(20);
  const [search, setSearchState] = useState("");
  const [debounced, setDebounced] = useState("");
  const [status, setStatusState] = useState("");
  const [trash, setTrashState] = useState(false);
  const [data, setData] = useState<Data<T>>({ items: [], total: 0, page: 1, limit: 20 });
  const [loadedKey, setLoadedKey] = useState("");
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  const extraKey = JSON.stringify(extra);
  const [prevExtra, setPrevExtra] = useState(extraKey);
  if (prevExtra !== extraKey) { setPrevExtra(extraKey); setPage(0); } // reset page while rendering, not in an effect

  useEffect(() => {
    const h = setTimeout(() => { setDebounced(search); setPage(0); }, 300);
    return () => clearTimeout(h);
  }, [search]);

  const query = qs({ page: page + 1, limit, search: debounced, status, trash: trash ? "true" : "", ...JSON.parse(extraKey) });
  const key = endpoint + query + "#" + tick;

  useEffect(() => {
    let alive = true;
    api<Data<T>>(endpoint + query)
      .then(d => { if (alive) { setData(d); setError(""); } })
      .catch(e => { if (alive) setError(errMsg(e)); })
      .finally(() => { if (alive) setLoadedKey(key); });
    return () => { alive = false; };
  }, [endpoint, query, key]);

  return {
    data, loading: loadedKey !== key, error, reload: () => setTick(n => n + 1),
    page, setPage, limit, setLimit: (n: number) => { setLimitState(n); setPage(0); },
    search, setSearch: setSearchState,
    status, setStatus: (s: string) => { setStatusState(s); setPage(0); },
    trash, setTrash: (b: boolean) => { setTrashState(b); setPage(0); },
  };
}
