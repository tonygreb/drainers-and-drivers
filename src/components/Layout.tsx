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
  courseSignedIn = false,
  onSignOut,
}: LayoutProps) {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isCourse = pathname === "/course";

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-blue focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 text-ink backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
          <Link
            to="/"
            className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.22em]"
          >
            <span>Tony Grebmeier</span>
            <span className="hidden text-blue sm:inline">·</span>
            <span className="hidden font-normal text-muted sm:inline">
              Drainers &amp; Drivers
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-muted" aria-label="Primary">
            {courseSignedIn ? (
              <>
                <Link
                  to="/course"
                  aria-current="page"
                  className="text-xs font-semibold uppercase tracking-[0.14em] hover:text-ink"
                >
                  Course
                </Link>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="whitespace-nowrap rounded-full border border-ink/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-ink transition hover:border-navy"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                {isCourse ? null : (
                  <Link to="/course" className="hidden hover:text-ink sm:inline">
                    Sign In
                  </Link>
                )}
                <Link to="/faq" className="hover:text-ink">
                  FAQ
                </Link>
                {isHome ? (
                  <a
                    href="#enroll"
                    className="whitespace-nowrap rounded-full bg-blue px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-blue-2"
                  >
                    Start Free
                  </a>
                ) : (
                  <Link
                    to="/#enroll"
                    className="whitespace-nowrap rounded-full bg-blue px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-blue-2"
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
      <footer className="dd-footer border-t border-line text-ink">
        <div className="mx-auto max-w-6xl px-5">
          <div className="dd-ft-top">
            <Link to="/" aria-label="Tony Grebmeier, Drainers and Drivers home" className="dd-ft-brand">
              Tony Grebmeier
            </Link>
          </div>

          <div className="dd-ft-cols">
            <nav aria-label="Class" className="dd-ft-col">
              <p className="dd-ft-h">Class</p>
              <Link to="/#lessons">Course Lessons</Link>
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
          </div>
        </div>
      </footer>
      <AccessibilityWidget />
    </div>
  );
}
