import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";

const STORE_URL = "https://www.befulfilledjournal.com";
const STORAGE_KEY = "dd-welcome-offer";

export type WelcomeOffer = {
  email: string;
  message: string;
  code: string | null;
  claimUrl: string;
  preview: boolean;
};

export function saveWelcomeOffer(offer: WelcomeOffer) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(offer));
  } catch {
    // Preview and private windows can block storage. The page still works from the query flag.
  }
}

function readWelcomeOffer(): WelcomeOffer | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WelcomeOffer>;
    if (!parsed.email && !parsed.preview) return null;
    return {
      email: typeof parsed.email === "string" ? parsed.email : "",
      message: typeof parsed.message === "string" ? parsed.message : "",
      code: typeof parsed.code === "string" && parsed.code.trim() ? parsed.code.trim() : null,
      claimUrl: typeof parsed.claimUrl === "string" && parsed.claimUrl ? parsed.claimUrl : STORE_URL,
      preview: Boolean(parsed.preview),
    };
  } catch {
    return null;
  }
}

function useReduceMotion() {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduceMotion(
        motion.matches || document.documentElement.classList.contains("dd-a11y-reduce"),
      );
    };
    update();
    motion.addEventListener("change", update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      motion.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  return reduceMotion;
}

const CONFETTI = Array.from({ length: 28 }, (_, index) => index);

export default function WelcomePage() {
  const [params] = useSearchParams();
  const preview = params.get("preview") === "1";
  const reduceMotion = useReduceMotion();
  const stored = useMemo(() => (preview ? null : readWelcomeOffer()), [preview]);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, []);

  if (!preview && !stored) {
    return <Navigate to="/#enroll" replace />;
  }

  const offer: WelcomeOffer = preview
    ? {
        email: "",
        message: "Preview only. No discount code is issued.",
        code: null,
        claimUrl: STORE_URL,
        preview: true,
      }
    : stored!;

  const codeLabel = offer.code ?? "YOUR CODE";

  return (
    <Layout>
      <section className={"dd-welcome" + (reduceMotion ? " is-still" : "")}>
        {reduceMotion ? null : (
          <div className="dd-confetti" aria-hidden="true">
            {CONFETTI.map((piece) => (
              <span key={piece} className={"dd-confetti-piece piece-" + (piece % 7)} />
            ))}
          </div>
        )}

        <div className="dd-welcome-grid mx-auto max-w-6xl px-5 py-6 sm:py-16">
          <div className="dd-welcome-copy">
            <p className="dd-kicker">Drainers and Drivers</p>
            <h1 className="dd-welcome-title">You're in.</h1>
            <p className="dd-welcome-gift">
              Here's a welcome gift: the BeFulfilled Journal at 50% off
            </p>
            <p className="dd-welcome-price">
              <span className="dd-welcome-was">$30</span>
              <span aria-hidden="true"> → </span>
              <span className="dd-welcome-now">$15</span>
            </p>
            <figure className="dd-welcome-shot dd-welcome-shot-inline">
              <img
                src="/images/journal-welcome.webp"
                alt="The BeFulfilled Journal, closed and open on a table"
                width={1920}
                height={1122}
              />
            </figure>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              200 pages built to carry you through 90 days of planning your day, closing your day, and writing down what you're grateful for.
            </p>

            <div className="dd-welcome-code">
              <p className="dd-welcome-code-label">{offer.code ? "Your code" : "Code placeholder"}</p>
              <p className="dd-welcome-code-value">{codeLabel}</p>
              {offer.preview || !offer.code ? (
                <p className="mt-2 text-sm text-muted">
                  {offer.preview
                    ? "Preview only. No discount code is issued, and this button opens the journal page with no code."
                    : "No discount code is issued yet. This button opens the journal page with no code."}
                </p>
              ) : (
                <p className="mt-2 text-sm text-muted">
                  This single-use code takes 50% off one BeFulfilled Journal.
                </p>
              )}
            </div>

            <div className="dd-welcome-actions mt-8 flex flex-col items-start gap-4">
              <a href={offer.claimUrl} className="dd-btn dd-welcome-claim">
                Claim My 50% Off
              </a>
              <Link to="/course" className="text-sm font-semibold uppercase tracking-[0.12em] text-blue underline underline-offset-4">
                Start Day 1
              </Link>
            </div>

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted">
              {offer.email
                ? `Check your inbox and confirm your email to open Day 1. Sent to ${offer.email}.`
                : "Confirm your email to open Day 1. This preview does not enroll anyone or send mail."}
            </p>
          </div>

          <figure className="dd-welcome-shot dd-welcome-shot-side">
            <img
              src="/images/journal-welcome.webp"
              alt="The BeFulfilled Journal, closed and open on a table"
              width={1920}
              height={1122}
            />
          </figure>
        </div>
      </section>
    </Layout>
  );
}
