import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import AccessibilityWidget from "./AccessibilityWidget";
import {
  AI_DISCLOSURE,
  COPYRIGHT,
  EDUCATIONAL_DISCLAIMER,
} from "../../shared/course";

type LayoutProps = {
  children: ReactNode;
  dark?: boolean;
  /** True when a signed-in student is viewing /course. */
  courseSignedIn?: boolean;
  onSignOut?: () => void;
};

export default function Layout({
  children,
  dark = false,
  courseSignedIn = false,
  onSignOut,
}: LayoutProps) {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isCourse = pathname === "/course";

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
          <nav className={navClass} aria-label="Primary">
            {courseSignedIn ? (
              <>
                <Link
                  to="/course"
                  aria-current="page"
                  className={"text-xs font-semibold uppercase tracking-[0.14em] " + linkHover}
                >
                  Course
                </Link>
                <button
                  type="button"
                  onClick={onSignOut}
                  className={
                    "whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition " +
                    (dark
                      ? "border-white/20 text-cream hover:border-bronze/60"
                      : "border-ink/20 text-ink hover:border-bronze")
                  }
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                {isCourse ? null : (
                  <Link to="/course" className={"hidden sm:inline " + linkHover}>
                    Sign In
                  </Link>
                )}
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
              </>
            )}
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="dd-footer border-t border-white/10 text-cream">
        <div className="mx-auto max-w-6xl px-5">
          <div className="dd-ft-top">
            <Link to="/" aria-label="Tony Grebmeier, Drainers and Drivers home" className="dd-ft-brand">
              Tony Grebmeier
            </Link>
          </div>

          <div className="dd-ft-cols">
            <nav aria-label="Class" className="dd-ft-col">
              <p className="dd-ft-h">Class</p>
              <Link to="/#lessons">Lesson Plan</Link>
              <Link to="/#workbook">Workbook</Link>
              <Link to="/course">Course Sign In</Link>
              <Link to="/faq">FAQ</Link>
            </nav>
            <nav aria-label="Privacy and legal" className="dd-ft-col">
              <p className="dd-ft-h">Privacy &amp; Legal</p>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/privacy#california">California Privacy Rights</Link>
              <Link to="/terms">Terms &amp; Disclaimer</Link>
              <Link to="/opt-out">How to Opt Out</Link>
              <Link to="/accessibility">Accessibility</Link>
            </nav>
          </div>

          <div className="dd-ft-notes">
            <p>{EDUCATIONAL_DISCLAIMER}</p>
            <p>{AI_DISCLOSURE}</p>
          </div>

          <div className="dd-ft-legal">
            <span className="dd-ft-copy">{COPYRIGHT}</span>
            <nav aria-label="Legal" className="dd-ft-legal-links">
              <Link to="/privacy">Privacy</Link>
              <Link to="/terms">Terms &amp; Conditions</Link>
              <Link to="/accessibility">Accessibility</Link>
            </nav>
          </div>
        </div>
      </footer>
      <AccessibilityWidget />
    </div>
  );
}
