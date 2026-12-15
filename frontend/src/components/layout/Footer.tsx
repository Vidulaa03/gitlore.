import Link from "next/link";
import { BrandLogo } from "@/components/animations/FloatingElements";

export function Footer() {
  return (
    <footer className="border-t-[3px] border-[#151515] bg-[#151515] text-[#F5F1E8]">
      <div className="mx-auto grid w-full max-w-[1600px] gap-10 px-4 py-12 sm:px-8 lg:px-10 md:grid-cols-12">
        <div className="md:col-span-5 space-y-4">
          <BrandLogo inverse size="lg" />
          <p className="max-w-md font-display text-lg font-medium text-[#F5F1E8]/85">
            Your commits have a story. We tell it. Built for curious builders,
            late-night tinkerers, and open-source adventurers.
          </p>
          <p className="font-mono-lore text-xs text-[#D5FF36]">
            Zero productivity scoring. Transparent calculations. Your data stays yours.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
          <div className="space-y-3">
            <h3 className="font-mono-lore text-xs font-bold uppercase tracking-widest text-[#FF79B9]">
              About GitWrapped
            </h3>
            <ul className="space-y-2 text-sm text-[#F5F1E8]/80">
              <li>
                <Link href="/#how-it-works" className="hover:text-[#D5FF36]">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/recap" className="hover:text-[#D5FF36]">
                  2026 Recap Experience
                </Link>
              </li>
              <li>
                <Link href="/arcade" className="hover:text-[#D5FF36]">
                  Developer Arcade
                </Link>
              </li>
              <li>
                <Link href="/achievements" className="hover:text-[#D5FF36]">
                  Achievements
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono-lore text-xs font-bold uppercase tracking-widest text-[#D5FF36]">
              GitHub &amp; Privacy
            </h3>
            <ul className="space-y-2 text-sm text-[#F5F1E8]/80">
              <li>
                <Link href="/connect" className="hover:text-[#D5FF36]">
                  Connect GitHub
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#D5FF36]">
                  Privacy &amp; Data Deletion
                </Link>
              </li>
              <li>
                <Link href="/privacy#permissions" className="hover:text-[#D5FF36]">
                  OAuth Permissions
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-[#D5FF36]">
                  Share Card &amp; Profile
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono-lore text-xs font-bold uppercase tracking-widest text-[#FF5738]">
              Contact
            </h3>
            <ul className="space-y-2 text-sm text-[#F5F1E8]/80">
              <li>
                <a href="mailto:hello@gitlore.dev" className="hover:text-[#D5FF36]">
                  hello@gitlore.dev
                </a>
              </li>
              <li>
                <Link href="/arcade/roast" className="hover:text-[#D5FF36]">
                  Roast My GitHub
                </Link>
              </li>
              <li>
                <Link href="/arcade/twin" className="hover:text-[#D5FF36]">
                  Coding Twin (Preview)
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-[#F5F1E8]/15">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col items-start justify-between gap-3 px-4 py-5 font-mono-lore text-xs text-[#F5F1E8]/60 sm:flex-row sm:items-center sm:px-8 lg:px-10">
          <span>© {new Date().getFullYear()} GitWrapped. Not affiliated with GitHub, Inc.</span>
          <span>Made for developers who ship, experiment, and break staging on Fridays.</span>
        </div>
      </div>
    </footer>
  );
}
