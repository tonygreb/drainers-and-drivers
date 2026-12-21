import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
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
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  const headerClass =
    "sticky top-0 z-40 border-b backdrop-blur-md " +
    (dark
      ? "border-white/10 bg-charcoal/85 text-cream"
      : "hairline bg-cream/90 text-ink");

  const navClass =
    "flex items-center gap-4 text-sm " + (dark ? "text-cream/75" : "text-muted");

  const linkHover = dark ? "hover:text-cream" : "hover:text-ink";

  return (
    <div
      className={
        dark
          ? "on-dark min-h-screen bg-charcoal text-cream"
          : "min-h-screen bg-cream text-ink"
      }
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-bronze focus:px-4 focus:py-2 focus:text-charcoal"
      >
        Skip to content
      </a>
      <header className={headerClass}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
          <Link
            to="/"
            className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.22em]"
          >
            <span>Tony Grebmeier</span>
            <span className="hidden text-bronze sm:inline">·</span>
            <span
              className={
                "hidden sm:inline " +
                (dark ? "font-normal text-cream/70" : "font-normal text-muted")
              }
            >
              Drainers &amp; Drivers
            </span>
          </Link>
          <nav className={navClass}>
            <Link to="/course" className={"hidden sm:inline " + linkHover}>
              Sign In
            </Link>
            <Link to="/faq" className={linkHover}>
              FAQ
            </Link>
            {isHome ? (
              <a
                href="#enroll"
                className="whitespace-nowrap rounded-full bg-bronze px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-charcoal transition hover:bg-bronze-2"
              >
                Start Free
              </a>
            ) : (
              <Link
                to="/#enroll"
                className="whitespace-nowrap rounded-full bg-bronze px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-charcoal transition hover:bg-bronze-2"
              >
                Start Free
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="border-t border-white/10 bg-charcoal text-cream">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">
              Tony Grebmeier
            </p>
            <p className="mt-2.5 max-w-xl text-sm text-cream/65">
              Entrepreneur, speaker, and coach, creator of the BeFulfilled Journal and host of The
              Real Stories Behind Success.
            </p>
            <p className="mt-5 text-sm text-cream/80">{COPYRIGHT}</p>
            <p className="mt-3 max-w-2xl text-xs leading-5 text-cream/50">
              {EDUCATIONAL_DISCLAIMER}
            </p>
            <p className="mt-2 max-w-2xl text-xs leading-5 text-cream/50">{AI_DISCLOSURE}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-2 text-sm text-cream/70">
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
                Terms &amp; Disclaimer
              </Link>
              <Link to="/opt-out" className="hover:text-cream">
                How to Opt Out
              </Link>
            </div>
            <div className="flex flex-col gap-2 text-sm text-cream/70">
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
