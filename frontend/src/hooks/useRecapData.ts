"use client";

import { useCallback, useEffect, useState } from "react";
import { DEMO_RECAP_DATA } from "@/lib/demo-data";
import {
  clearCustomRecap,
  fetchActiveRecap,
  fetchAuthStatus,
  type AuthSessionStatus,
} from "@/services/api";
import type { AnnualRecapData } from "@/types/gitlore";

export function useRecapData(year = 2026) {
  const [recap, setRecap] = useState<AnnualRecapData>(DEMO_RECAP_DATA);
  const [source, setSource] = useState<"authenticated" | "public-github" | "demo">("demo");
  const [auth, setAuth] = useState<AuthSessionStatus>({
    authenticated: false,
    backendReachable: false,
    oauthConfigured: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const [authRes, recapRes] = await Promise.all([
        fetchAuthStatus(),
        fetchActiveRecap(year),
      ]);
      if (!active) return;
      setAuth(authRes);
      setRecap(recapRes.recap);
      setSource(recapRes.source);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [year]);

  const resetToDemo = useCallback(() => {
    clearCustomRecap();
    setRecap(DEMO_RECAP_DATA);
    setSource("demo");
  }, []);

  return { recap, source, auth, loading, setRecap, resetToDemo };
}
