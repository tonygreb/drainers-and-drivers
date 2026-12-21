import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  AI_DISCLOSURE,
  COPYRIGHT,
  EDUCATIONAL_DISCLAIMER,
  LINKS,
} from "../../shared/course";

type LayoutProps = {
  children: ReactNode;
  dark?: boolean;
};

export default function Layout({ children, dark = false }: LayoutProps) {
  return (
    <div className={dark ? "min-h-screen bg-charcoal text-cream" : "min-h-screen bg-cream text-ink"}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-bronze focus:px-4 focus:py-2 focus:text-charcoal"
      >
        Skip to content
      </a>
      <header
        className={`border-b ${dark ? "border-white/10 bg-charcoal" : "hairline bg-cream/90"} backdrop-blur`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="font-serif text-xl tracking-tight">
            Drainers and Drivers
          </Link>
          <nav className={`flex items-center gap-4 text-sm ${dark ? "text-cream/70" : "text-muted"}`}>
            <Link to="/faq" className={dark ? "hover:text-cream" : "hover:text-ink"}>
              FAQ
            </Link>
            <a href={LINKS.tony} className={dark ? "hover:text-cream" : "hover:text-ink"}>
              tonygrebmeier.com
            </a>
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="border-t border-white/10 bg-charcoal text-cream">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="font-serif text-2xl">Tony Grebmeier</p>
            <p className="mt-2 max-w-xl text-sm text-cream/70">
              Co-founder and former CEO of ShipOffers. Creator of the BeFulfilled Journal,
              SteelWithin, and The Real Stories Behind Success. Learn more at tonygrebmeier.com.
            </p>
            <p className="mt-5 text-sm text-cream/80">{COPYRIGHT}</p>
            <p className="mt-3 max-w-2xl text-xs leading-6 text-cream/60">{EDUCATIONAL_DISCLAIMER}</p>
            <p className="mt-3 max-w-2xl text-xs leading-6 text-cream/60">{AI_DISCLOSURE}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-2 text-sm text-cream/75">
              <Link to="/faq" className="hover:text-cream">
                FAQ
              </Link>
              <Link to="/privacy" className="hover:text-cream">
                Privacy Policy
              </Link>
              <Link to="/privacy#california" className="hover:text-cream">
                Your California Privacy Rights
              </Link>
              <Link to="/terms" className="hover:text-cream">
                Terms & Disclaimer
              </Link>
              <Link to="/opt-out" className="hover:text-cream">
                How to Opt Out
              </Link>
            </div>
            <div className="flex flex-col gap-2 text-sm text-cream/75">
              <a href={LINKS.tony} className="hover:text-cream">
                tonygrebmeier.com
              </a>
              <a href={LINKS.journal} className="hover:text-cream">
                BeFulfilled Journal
              </a>
              <a href={LINKS.applePodcast} className="hover:text-cream">
                Podcast
              </a>
              <a href={LINKS.spotifyPodcast} className="hover:text-cream">
                Podcast on Spotify
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
