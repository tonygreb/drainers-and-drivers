import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import AccessibilityWidget from "./AccessibilityWidget";
import {
  AI_DISCLOSURE,
  copyrightNotice,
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
      <header className="sticky top-0 z-40 bg-paper/92 text-ink backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
          <Link to="/" className="dd-brand" aria-label="BeFulfilled, Drainers and Drivers home">
            <img
              src="/images/bf-logo-dark.svg"
              alt="BeFulfilled"
              width={168}
              height={27}
              className="dd-brand-logo"
            />
            <span className="dd-brand-course">
              <img src="/favicon.svg" alt="" width={28} height={28} className="dd-brand-icon" />
              <span>Drainers and Drivers</span>
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-muted" aria-label="Primary">
            {courseSignedIn ? (
              <>
                <button
                  type="button"
                  className="dd-a11y-header"
                  aria-label="Accessibility options"
                  onClick={() => window.dispatchEvent(new Event("dd-a11y-open"))}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <circle cx="12" cy="4.2" r="2.1" fill="currentColor" />
                    <path
                      d="M4.5 8.2c2.4.8 4.9 1.2 7.5 1.2s5.1-.4 7.5-1.2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M12 9.6v4.2m0 0-3 6.4m3-6.4 3 6.4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </svg>
                </button>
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
                <button
                  type="button"
                  className="dd-a11y-header"
                  aria-label="Accessibility options"
                  onClick={() => window.dispatchEvent(new Event("dd-a11y-open"))}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <circle cx="12" cy="4.2" r="2.1" fill="currentColor" />
                    <path
                      d="M4.5 8.2c2.4.8 4.9 1.2 7.5 1.2s5.1-.4 7.5-1.2"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      fill="none"
                    />
                    <path
                      d="M12 9.6v4.2m0 0-3 6.4m3-6.4 3 6.4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </svg>
                </button>
                {isHome ? (
                  <a
                    href="#enroll"
                    className="dd-btn dd-btn-small"
                  >
                    Start Free
                  </a>
                ) : (
                  <Link
                    to="/#enroll"
                    className="dd-btn dd-btn-small"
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
      <footer className="dd-footer text-ink">
        <div className="mx-auto max-w-6xl px-5">
          <div className="dd-ft-top">
            <Link to="/" aria-label="BeFulfilled, Drainers and Drivers home" className="dd-ft-brand">
              <img
                src="/images/bf-logo-dark.svg"
                alt="BeFulfilled"
                width={148}
                height={24}
                className="dd-brand-logo"
              />
            </Link>
            <p className="dd-ft-course">Drainers and Drivers, a free class from Tony Grebmeier</p>
          </div>

          <div className="dd-ft-cols">
            <nav aria-label="Class" className="dd-ft-col">
              <p className="dd-ft-h">Class</p>
              <Link to="/#lessons">Course Lessons</Link>
              <Link to="/course">Course Sign In</Link>
              <Link to="/faq">FAQ</Link>
            </nav>
            <nav aria-label="Privacy and legal" className="dd-ft-col">
              <p className="dd-ft-h">Privacy and Legal</p>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/privacy#california">California Privacy Rights</Link>
              <Link to="/terms">Terms and Disclaimer</Link>
              <Link to="/opt-out">How to Opt Out</Link>
              <Link to="/accessibility">Accessibility</Link>
            </nav>
          </div>

          <div className="dd-ft-notes">
            <p>{EDUCATIONAL_DISCLAIMER}</p>
            <p>{AI_DISCLOSURE}</p>
          </div>

          <div className="dd-ft-legal">
            <span className="dd-ft-copy">{copyrightNotice()}</span>
          </div>
        </div>
      </footer>
      <AccessibilityWidget />
    </div>
  );
}
