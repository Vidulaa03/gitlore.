"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { BrandLogo } from "@/components/animations/FloatingElements";

const NAV_ITEMS = [
  { href: "/recap", label: "Recap" },
  { href: "/arcade", label: "Arcade" },
  { href: "/achievements", label: "Achievements" },
  { href: "/profile", label: "Card & Profile" },
  { href: "/privacy", label: "Privacy" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-[3px] border-[#151515] bg-[#F5F1E8]/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-4 py-3 sm:px-8 lg:px-10">
        <Link href="/" aria-label="GitWrapped home" className="focus:outline-none">
          <BrandLogo size="md" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 font-display text-sm font-bold transition-colors ${
                  active
                    ? "border-2 border-[#151515] bg-[#D5FF36] text-[#151515] shadow-[2px_2px_0px_#151515]"
                    : "text-[#151515] hover:bg-[#151515]/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/connect#add-github"
            className="lore-btn hidden whitespace-nowrap items-center gap-2 rounded-xl bg-[#FF5738] px-4 py-2 font-display text-sm font-bold text-[#F5F1E8] sm:inline-flex"
          >
            <Sparkles className="h-4 w-4" />
            Add My GitHub
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="lore-btn inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D5FF36] text-[#151515] lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t-[3px] border-[#151515] bg-[#F5F1E8] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl border-2 border-[#151515] px-4 py-2.5 font-display text-base font-bold ${
                    active ? "bg-[#D5FF36]" : "bg-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/connect#add-github"
              onClick={() => setOpen(false)}
              className="lore-btn mt-1 flex items-center justify-center gap-2 rounded-xl bg-[#FF5738] px-4 py-3 font-display text-base font-bold text-[#F5F1E8]"
            >
              <Sparkles className="h-4 w-4" />
              ADD MY OWN GITHUB
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
