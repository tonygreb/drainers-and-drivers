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
      <header className="v3-nav sticky top-0 z-40">
        <div className="v3-nav-inner">
          <Link to="/" className="v3-brand" aria-label="BeFulfilled, Drainers and Drivers home">
            <img
              src="/images/bf-logo-official.png"
              alt="BeFulfilled"
              width={168}
              height={27}
              className="v3-brand-logo"
            />
            <span className="v3-brand-sub">Drainers and Drivers</span>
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
                {isHome || isCourse ? null : (
                  <Link to="/course" className="hidden hover:text-ink sm:inline">
                    Sign In
                  </Link>
                )}
                {isHome ? null : (
                  <Link to="/faq" className="hover:text-ink">
                    FAQ
                  </Link>
                )}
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
                <span className="v3-free-pill">100% Free Class</span>
                {isHome ? (
                  <a href="#enroll" className="v3-nav-cta">
                    Start Free
                  </a>
                ) : (
                  <Link to="/#enroll" className="v3-nav-cta">
                    Start Free
                  </Link>
                )}
              </>
            )}
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="v3-footer">
        <div className="v3-footer-brand">
          <Link to="/" className="v3-footer-plate" aria-label="BeFulfilled, Drainers and Drivers home">
            <img src="/images/bf-logo-official.png" alt="BeFulfilled" width={148} height={24} />
          </Link>
          <span className="v3-footer-sub">Drainers and Drivers</span>
        </div>
        <p className="v3-footer-copy">{copyrightNotice()}</p>
        <nav className="v3-footer-links" aria-label="Footer">
          <Link to="/faq">FAQ</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy#california">California Privacy Rights</Link>
          <Link to="/opt-out">How to Opt Out</Link>
          <Link to="/accessibility">Accessibility</Link>
          <button
            type="button"
            className="v3-footer-a11y"
            onClick={() => window.dispatchEvent(new Event("dd-a11y-open"))}
          >
            Accessibility options
          </button>
          <Link to="/course">Course Sign In</Link>
        </nav>
        <div className="v3-footer-notes">
          <p>{EDUCATIONAL_DISCLAIMER}</p>
          <p>{AI_DISCLOSURE}</p>
        </div>
      </footer>
      <AccessibilityWidget />
    </div>
  );
}
