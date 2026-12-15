"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Database, Lock, ShieldCheck, Trash2 } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { disconnectAndDeleteData } from "@/services/api";

export default function PrivacyPage() {
  const [status, setStatus] = useState<"idle" | "deleting" | "deleted" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleDeleteAccount() {
    setStatus("deleting");
    setMessage(null);
    try {
      await disconnectAndDeleteData();
      setStatus("deleted");
      setMessage(
        "Your GitWrapped session, encrypted OAuth token, and stored recap snapshots have been permanently deleted."
      );
    } catch {
      setStatus("error");
      setMessage(
        "No live authenticated backend session was active (or backend is offline). In Demo Mode, zero personal GitHub data is stored on any server."
      );
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[#F5F1E8] bg-halftone py-10 sm:py-14">
        <div className="mx-auto w-full max-w-[1520px] px-4 sm:px-8 lg:px-10 space-y-8">
          <header className="border-b-[3px] border-[#151515] pb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#151515] bg-[#D5FF36] px-3 py-1 font-mono-lore text-xs font-bold uppercase">
              <ShieldCheck className="h-4 w-4" />
              DATA ACCURACY &amp; PRIVACY
            </span>
            <h1 className="mt-4 font-punch text-4xl uppercase sm:text-5xl">
              HOW GITWRAPPED COUNTS, PROTECTS &amp; DELETES YOUR DATA.
            </h1>
            <p className="mt-3 font-display text-base text-[#151515]/80">
              No black-box metrics. No fake stats. No hidden retention.
            </p>
          </header>

          {/* Metric Definitions */}
          <section className="lore-card rounded-3xl bg-white p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 font-punch text-xl uppercase text-[#7957FF]">
              <Database className="h-5 w-5" />
              Metric Definitions &amp; Calculation Rules
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-[#151515] bg-[#F5F1E8] p-4">
                <h2 className="font-punch text-sm uppercase">Commits</h2>
                <p className="mt-1 font-display text-xs leading-relaxed">
                  Authored commits across accessible repositories in the target
                  calendar year, paginated completely and deduplicated by commit SHA.
                  Never treated as hours worked or developer skill.
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#151515] bg-[#F5F1E8] p-4">
                <h2 className="font-punch text-sm uppercase">Contributions</h2>
                <p className="mt-1 font-display text-xs leading-relaxed">
                  Retrieved from GitHub&apos;s GraphQL{" "}
                  <code>contributionsCollection</code> calendar (commits, opened PRs,
                  issues, and PR reviews), aligned to UTC calendar days.
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#151515] bg-[#F5F1E8] p-4">
                <h2 className="font-punch text-sm uppercase">Pull Requests &amp; Issues</h2>
                <p className="mt-1 font-display text-xs leading-relaxed">
                  Counted separately from commits using authenticated GraphQL search
                  queries filtered by author and year boundaries.
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#151515] bg-[#F5F1E8] p-4">
                <h2 className="font-punch text-sm uppercase">Edge Cases Handled</h2>
                <p className="mt-1 font-display text-xs leading-relaxed">
                  Accounts for GitHub API pagination, rate-limit headers, deleted or
                  inaccessible repos, missing historical years, and avoids inferring
                  work hours from commit timestamps.
                </p>
              </div>
            </div>
          </section>

          {/* OAuth & Private Repos */}
          <section
            id="permissions"
            className="lore-card rounded-3xl bg-[#7957FF] p-6 text-[#F5F1E8] sm:p-8 space-y-4"
          >
            <div className="flex items-center gap-2 font-punch text-xl uppercase text-[#D5FF36]">
              <Lock className="h-5 w-5" />
              OAuth Scopes &amp; Private Repositories
            </div>
            <ul className="space-y-2.5 font-display text-sm">
              <li>
                • <strong>Default mode:</strong> Requests only{" "}
                <code>read:user</code> for public GitHub statistics.
              </li>
              <li>
                • <strong>Optional private mode:</strong> Requests read-only{" "}
                <code>repo</code> access only if you explicitly toggle it on{" "}
                <Link href="/connect" className="underline text-[#D5FF36]">
                  /connect
                </Link>
                . Private repository names are excluded from public share cards by
                default.
              </li>
              <li>
                • <strong>Token security:</strong> GitHub OAuth access tokens are
                AES-encrypted by the backend and never sent to browser JavaScript.
              </li>
            </ul>
          </section>

          {/* Delete & Disconnect */}
          <section className="lore-card rounded-3xl bg-[#151515] p-6 text-[#F5F1E8] sm:p-8 space-y-4">
            <h2 className="font-punch text-xl uppercase text-[#FF5738]">
              Disconnect &amp; Delete GitWrapped Data
            </h2>
            <p className="font-display text-sm text-[#F5F1E8]/85">
              Remove your GitHub connection, revoke session cookies, and erase all
              stored recaps, language totals, achievements, and share cards from the
              local SQLite database.
            </p>

            {message ? (
              <div
                className={`flex items-start gap-2 rounded-xl border-2 p-3 font-display text-xs ${
                  status === "deleted"
                    ? "border-[#D5FF36] bg-[#D5FF36]/15 text-[#D5FF36]"
                    : "border-[#FF79B9] bg-[#FF79B9]/15 text-[#FF79B9]"
                }`}
              >
                {status === "deleted" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{message}</span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleDeleteAccount}
              disabled={status === "deleting"}
              className="lore-btn inline-flex items-center gap-2 rounded-xl bg-[#FF5738] px-5 py-3 font-punch text-sm uppercase text-[#F5F1E8]"
            >
              <Trash2 className="h-4 w-4" />
              {status === "deleting"
                ? "Deleting Stored Data..."
                : "Disconnect & Delete All My Data"}
            </button>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
