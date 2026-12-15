"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Github,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { normalizeGitHubUsername } from "@/lib/github-username";
import {
  fetchAuthStatus,
  fetchPublicGitHubRecap,
  generateRecapOnBackend,
  getGitHubOAuthStartUrl,
  type AuthSessionStatus,
} from "@/services/api";

const LOADING_MESSAGES = [
  "Digging through your repositories...",
  "Finding your coding era...",
  "Counting those commits...",
  "Investigating your developer stats...",
  "Putting your year together...",
];

const ERROR_MESSAGES: Record<string, { title: string; detail: string }> = {
  access_denied: {
    title: "GitHub Permission Denied",
    detail:
      "You cancelled or denied the GitHub OAuth request. No tokens were stored. You can reconnect anytime or add your public GitHub username below.",
  },
  rate_limited: {
    title: "GitHub API Rate Limit Reached",
    detail:
      "GitHub temporarily throttled API requests for this session. Please retry in a few minutes.",
  },
  token_expired: {
    title: "GitHub Session Expired",
    detail:
      "Your OAuth token expired or was revoked. Reconnect your GitHub account to refresh access.",
  },
  oauth_unconfigured: {
    title: "GitHub OAuth App Not Configured",
    detail:
      "The backend does not have GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET set yet. You can still use Add My Own GitHub below for an instant public GitHub recap!",
  },
};

function ConnectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorKey = searchParams.get("error");
  const connectedParam = searchParams.get("connected");

  const [usernameInput, setUsernameInput] = useState("");
  const [includePrivate, setIncludePrivate] = useState(false);
  const [auth, setAuth] = useState<AuthSessionStatus | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    fetchAuthStatus().then(setAuth);
  }, []);

  useEffect(() => {
    if (!isGenerating) return;
    const id = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1500);
    return () => clearInterval(id);
  }, [isGenerating]);

  // Real OAuth callback generation
  useEffect(() => {
    if (connectedParam !== "1") return;
    let active = true;
    async function runGeneration() {
      setIsGenerating(true);
      setGenError(null);
      try {
        await generateRecapOnBackend(2026);
        if (active) {
          router.push("/recap");
        }
      } catch (err) {
        if (active) {
          setIsGenerating(false);
          setGenError(
            err instanceof Error
              ? err.message
              : "Failed to build your GitHub recap."
          );
        }
      }
    }
    runGeneration();
    return () => {
      active = false;
    };
  }, [connectedParam, router]);

  async function handleAddPublicGitHub(e: FormEvent) {
    e.preventDefault();
    const cleaned = normalizeGitHubUsername(usernameInput);
    if (!cleaned) {
      setGenError("Enter your GitHub username or profile URL (for example: octocat or https://github.com/octocat).");
      return;
    }
    setGenError(null);
    setIsGenerating(true);
    try {
      await fetchPublicGitHubRecap(cleaned, 2026);
      router.push("/recap");
    } catch (err) {
      setIsGenerating(false);
      setGenError(
        err instanceof Error
          ? err.message
          : "Could not load that GitHub username."
      );
    }
  }

  function handleOAuthConnectClick() {
    if (!auth?.backendReachable || !auth?.oauthConfigured) {
      setGenError(
        "Full OAuth requires the Node.js backend with GITHUB_CLIENT_ID & GITHUB_CLIENT_SECRET. Use 'Add My Own GitHub' above right now for real public GitHub data!"
      );
      return;
    }
    window.location.href = getGitHubOAuthStartUrl(includePrivate);
  }

  const activeError = errorKey ? ERROR_MESSAGES[errorKey] : null;

  return (
    <main className="flex-1 bg-[#7957FF] bg-grid-dark py-10 text-[#F5F1E8] sm:py-14">
      <div className="mx-auto w-full max-w-[1520px] px-4 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border-2 border-[#151515] bg-[#F5F1E8] px-4 py-2 font-mono-lore text-xs font-bold uppercase text-[#151515] shadow-[3px_3px_0px_#151515]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        {isGenerating ? (
          <motion.section
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="lore-card-lg mt-8 rounded-3xl bg-[#151515] p-8 text-center sm:p-14"
          >
            <div className="mx-auto flex h-20 w-20 animate-bounce items-center justify-center rounded-2xl border-[3px] border-[#151515] bg-[#D5FF36] text-[#151515]">
              <Sparkles className="h-10 w-10" />
            </div>
            <h1 className="mt-6 font-punch text-3xl uppercase text-[#D5FF36] sm:text-5xl">
              {LOADING_MESSAGES[msgIndex]}
            </h1>
            <p className="mt-4 font-display text-base text-[#F5F1E8]/80">
              Querying GitHub APIs, deduplicating commits, and computing your
              2026 personality signals.
            </p>
            <div className="mx-auto mt-8 h-4 max-w-md overflow-hidden rounded-full border-2 border-[#F5F1E8] bg-[#151515]">
              <div className="h-full w-2/3 animate-pulse bg-[#FF5738]" />
            </div>
          </motion.section>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Main Connect Card */}
            <section
              id="add-github"
              className="lore-card-lg rounded-3xl bg-[#F5F1E8] p-7 text-[#151515] sm:p-9 lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-xs font-bold uppercase">
                <Github className="h-3.5 w-3.5" />
                CONNECT YOUR GITHUB
              </div>

              <h1 className="mt-5 font-punch text-4xl leading-[0.95] uppercase sm:text-5xl">
                LET&apos;S GET TO KNOW YOUR CODE.
              </h1>

              <p className="mt-4 font-display text-lg font-medium text-[#151515]/85">
                Connect your GitHub account. We&apos;ve got a year to unpack.
              </p>

              {/* Error banner */}
              {activeError || genError ? (
                <div
                  role="alert"
                  className="mt-6 rounded-2xl border-[3px] border-[#151515] bg-[#FF5738] p-4 text-[#F5F1E8]"
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <p className="font-punch text-sm uppercase">
                        {activeError?.title ?? "Connection Notice"}
                      </p>
                      <p className="mt-1 font-display text-sm">
                        {activeError?.detail ?? genError}
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Option 1: Instant Public GitHub Username */}
              <form
                onSubmit={handleAddPublicGitHub}
                className="mt-6 rounded-2xl border-[3px] border-[#151515] bg-[#D5FF36] p-5 shadow-[4px_4px_0px_#151515]"
              >
                <label
                  htmlFor="github-username-input"
                  className="flex items-center gap-2 font-punch text-base uppercase"
                >
                  <UserPlus className="h-4 w-4" />
                  Add My Own GitHub (Public Profile)
                </label>
                <p className="mt-1 font-display text-xs font-semibold text-[#151515]/80">
                  Enter any GitHub username to fetch real public repositories,
                  commits, PRs, issues, and languages instantly.
                </p>

                <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="github-username-input"
                    type="text"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="username or https://github.com/username"
                    autoComplete="username"
                    className="flex-1 rounded-xl border-2 border-[#151515] bg-white px-4 py-3 font-mono-lore text-sm font-bold text-[#151515] placeholder:text-[#151515]/45 focus:outline-none focus:ring-2 focus:ring-[#7957FF]"
                  />
                  <button
                    type="submit"
                    className="lore-btn inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF5738] px-5 py-3 font-punch text-sm uppercase text-[#F5F1E8]"
                  >
                    <Github className="h-4 w-4" />
                    Add My Own GitHub
                  </button>
                </div>
              </form>

              {/* Option 2: Full GitHub OAuth (with optional private repo toggle) */}
              <div className="mt-6 rounded-2xl border-2 border-[#151515] bg-white p-4">
                <div className="font-mono-lore text-[11px] font-bold uppercase text-[#7957FF]">
                  Or use Full GitHub OAuth (Includes Private Repos Option)
                </div>

                <label className="mt-3 flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={includePrivate}
                    onChange={(e) => setIncludePrivate(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#7957FF]"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-display text-sm font-bold">
                      <Lock className="h-4 w-4 text-[#7957FF]" />
                      Include private repository statistics (Optional)
                    </div>
                    <p className="mt-1 text-xs text-[#151515]/75">
                      Unchecked (default): <code>read:user</code> only. Checked:
                      read-only <code>repo</code> metadata without ever showing
                      private repo names on public share cards.
                    </p>
                  </div>
                </label>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleOAuthConnectClick}
                    className="lore-btn flex flex-1 items-center justify-center gap-3 rounded-xl bg-[#151515] px-5 py-3.5 font-punch text-sm uppercase text-[#D5FF36]"
                  >
                    <Github className="h-4 w-4" />
                    {auth?.authenticated
                      ? `Refresh OAuth (@${auth.username})`
                      : "Connect via GitHub OAuth"}
                  </button>

                  <Link
                    href="/recap"
                    className="lore-btn flex items-center justify-center gap-2 rounded-xl bg-[#FF79B9] px-5 py-3.5 font-display text-sm font-bold uppercase text-[#151515]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Demo Mode
                  </Link>
                </div>
              </div>

              <p className="mt-4 font-mono-lore text-[11px] text-[#151515]/70">
                OAuth backend status:{" "}
                {auth === null
                  ? "Checking..."
                  : auth.backendReachable
                  ? auth.oauthConfigured
                    ? "Connected & OAuth Ready"
                    : "Reachable (OAuth credentials pending in .env)"
                  : "Offline (Public GitHub lookup & Demo Mode ready)"}
              </p>
            </section>

            {/* Permission & Privacy Breakdown */}
            <aside className="space-y-5 lg:col-span-5">
              <div className="lore-card rounded-3xl bg-[#D5FF36] p-6 text-[#151515]">
                <div className="flex items-center gap-2 font-punch text-lg uppercase">
                  <ShieldCheck className="h-5 w-5" />
                  Permissions Explained
                </div>
                <ul className="mt-4 space-y-3 font-display text-sm font-medium">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#151515]" />
                    <span>
                      <strong>Public lookup mode:</strong> Reads only public
                      GitHub profile, repos, commits, PRs, and issues via
                      official GitHub REST APIs.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#151515]" />
                    <span>
                      <strong>Zero source code storage:</strong> We never store
                      file contents or commit diffs.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#151515]" />
                    <span>
                      <strong>Encrypted OAuth tokens:</strong> When using OAuth,
                      tokens stay on the server and are never exposed to browser JS.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="lore-card rounded-3xl bg-[#151515] p-6 text-[#F5F1E8]">
                <h2 className="font-punch text-lg uppercase text-[#FF79B9]">
                  Full Control Over Your Data
                </h2>
                <p className="mt-2 font-display text-sm text-[#F5F1E8]/85">
                  Want to switch back to Demo Mode or wipe stored recaps? Visit
                  the Privacy center anytime.
                </p>
                <Link
                  href="/privacy"
                  className="mt-4 inline-block font-mono-lore text-xs font-bold uppercase text-[#D5FF36] underline underline-offset-4"
                >
                  Read Privacy &amp; Calculation Docs →
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ConnectPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex-1 bg-[#7957FF] p-12 text-center font-punch text-2xl text-[#F5F1E8]">
            Loading Connect...
          </div>
        }
      >
        <ConnectContent />
      </Suspense>
      <Footer />
    </div>
  );
}
