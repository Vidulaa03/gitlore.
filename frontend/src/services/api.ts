import { DEMO_RECAP_DATA } from "@/lib/demo-data";
import type { AnnualRecapData } from "@/types/gitlore";

const BACKEND_PUBLIC_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:8080";

const CUSTOM_RECAP_STORAGE_KEY = "gitlore_custom_public_recap_v1";
const PUBLIC_PROFILE_REQUEST_TIMEOUT_MS = 25_000;

export interface AuthSessionStatus {
  authenticated: boolean;
  username?: string;
  avatarUrl?: string;
  includePrivateRepos?: boolean;
  backendReachable: boolean;
  oauthConfigured: boolean;
}

export function saveCustomRecap(recap: AnnualRecapData): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CUSTOM_RECAP_STORAGE_KEY, JSON.stringify(recap));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCustomRecap(): AnnualRecapData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CUSTOM_RECAP_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AnnualRecapData;
  } catch {
    return null;
  }
}

export function clearCustomRecap(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(CUSTOM_RECAP_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export async function fetchPublicGitHubRecap(
  username: string,
  year = 2026
): Promise<AnnualRecapData> {
  let res: Response;
  try {
    res = await fetch(
      `/api/github/public-profile?username=${encodeURIComponent(username.trim())}&year=${year}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(PUBLIC_PROFILE_REQUEST_TIMEOUT_MS),
      }
    );
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error("GitHub took too long to respond. Please try again.");
    }
    throw error;
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      body.message || `Could not fetch GitHub profile (${res.status}).`
    );
  }
  const recap = { ...(body as AnnualRecapData), isDemo: false };
  saveCustomRecap(recap);
  return recap;
}

export async function fetchAuthStatus(): Promise<AuthSessionStatus> {
  try {
    const res = await fetch(`${BACKEND_PUBLIC_BASE}/api/auth/me`, {
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        authenticated: false,
        backendReachable: true,
        oauthConfigured: false,
      };
    }
    const data = await res.json();
    return {
      authenticated: Boolean(data.authenticated),
      username: data.username,
      avatarUrl: data.avatarUrl,
      includePrivateRepos: Boolean(data.includePrivateRepos),
      backendReachable: data.backendReachable !== false,
      oauthConfigured: Boolean(data.oauthConfigured),
    };
  } catch {
    return {
      authenticated: false,
      backendReachable: false,
      oauthConfigured: false,
    };
  }
}

export function getGitHubOAuthStartUrl(includePrivateRepos: boolean): string {
  const scopeMode = includePrivateRepos ? "private" : "public";
  return `${BACKEND_PUBLIC_BASE}/api/auth/github/login?scope=${scopeMode}`;
}

export async function fetchActiveRecap(year = 2026): Promise<{
  recap: AnnualRecapData;
  source: "authenticated" | "public-github" | "demo";
}> {
  try {
    const res = await fetch(`${BACKEND_PUBLIC_BASE}/api/recap/${year}`, {
      credentials: "include",
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.source !== "demo" && data.totals) {
        return {
          recap: { ...(data as AnnualRecapData), isDemo: false },
          source: "authenticated",
        };
      }
    }
  } catch {
    // Check custom public recap or fallback to demo
  }

  const custom = loadCustomRecap();
  if (custom && custom.year === year) {
    return { recap: { ...custom, isDemo: false }, source: "public-github" };
  }

  return { recap: DEMO_RECAP_DATA, source: "demo" };
}

export async function generateRecapOnBackend(
  year = 2026
): Promise<AnnualRecapData> {
  const res = await fetch(`${BACKEND_PUBLIC_BASE}/api/recap/${year}/generate`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.message || `Recap generation failed (${res.status})`);
  }
  return (await res.json()) as AnnualRecapData;
}

export async function disconnectAndDeleteData(): Promise<void> {
  clearCustomRecap();
  const res = await fetch(`${BACKEND_PUBLIC_BASE}/api/account`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error("Could not delete account data on backend.");
  }
}
