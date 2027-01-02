import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";
import { JOURNAL_PRODUCT_URL, journalClaimUrl } from "../../shared/journal";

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

function claimHref(offer: WelcomeOffer): string {
  if (!offer.code) return JOURNAL_PRODUCT_URL;
  if (offer.claimUrl.includes("/cart/")) return offer.claimUrl;
  return journalClaimUrl(offer.code);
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
      claimUrl:
        typeof parsed.claimUrl === "string" && parsed.claimUrl
          ? parsed.claimUrl
          : journalClaimUrl(typeof parsed.code === "string" ? parsed.code : null),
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

const CONFETTI = Array.from({ length: 36 }, (_, index) => index);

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
        claimUrl: JOURNAL_PRODUCT_URL,
        preview: true,
      }
    : stored!;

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

        <div className="dd-welcome-stage">
          <div className="dd-welcome-card">
            <p className="dd-welcome-kicker">Drainers and Drivers</p>
            <h1 className="dd-welcome-title">You're in.</h1>
            <p className="dd-welcome-gift">
              Here's a welcome gift: the BeFulfilled Journal at 50% off
            </p>

            <div className="dd-welcome-art">
              <img
                className="dd-welcome-photo"
                src="/images/journal-welcome.webp"
                alt="The BeFulfilled Journal open on a table"
                width={1920}
                height={1122}
              />
              <img
                className="dd-welcome-cover"
                src="/images/journal-cover.png"
                alt="BeFulfilled Journal cover"
                width={1052}
                height={1534}
              />
            </div>

            <p className="dd-welcome-price">
              <span className="dd-welcome-was">$30</span>
              <span className="dd-welcome-now">$15</span>
            </p>

            <a href={claimHref(offer)} className="dd-welcome-claim">
              Claim My 50% Off
            </a>
            <Link to="/course" className="dd-welcome-start">
              Start Day 1
            </Link>

            {offer.code ? (
              <div className="dd-welcome-code">
                <p className="dd-welcome-code-label">Your code</p>
                <p className="dd-welcome-code-value">{offer.code}</p>
                <p className="dd-welcome-code-note">
                  This single-use code takes 50% off one BeFulfilled Journal.
                </p>
              </div>
            ) : null}

            <p className="dd-welcome-note">
              {offer.email
                ? `Check your inbox and confirm your email to open Day 1. Sent to ${offer.email}.`
                : "Confirm your email to open Day 1."}
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
