import { useState } from "react";

function DrainerArt() {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" className="dd-energy-art">
      <ellipse cx="80" cy="104" rx="42" ry="8" fill="#d5e3f4" />
      <path d="M46 28h68l-8 62H54L46 28z" fill="#ffffff" stroke="#142033" strokeWidth="4" />
      <path d="M54 48h52" stroke="#376cbe" strokeWidth="4" />
      <path d="M58 62c8 10 8 18 0 26" fill="none" stroke="#376cbe" strokeWidth="4" strokeLinecap="round" />
      <path d="M80 66c8 10 8 18 0 26" fill="none" stroke="#376cbe" strokeWidth="4" strokeLinecap="round" />
      <path d="M102 62c8 10 8 18 0 26" fill="none" stroke="#376cbe" strokeWidth="4" strokeLinecap="round" />
      <circle cx="118" cy="86" r="5" fill="#ffd23f" />
    </svg>
  );
}

function DriverArt() {
  return (
    <svg viewBox="0 0 160 120" aria-hidden="true" className="dd-energy-art">
      <circle cx="80" cy="58" r="28" fill="#ffd23f" />
      <g stroke="#142033" strokeWidth="4" strokeLinecap="round">
        <path d="M80 16v10" />
        <path d="M80 90v10" />
        <path d="M38 58h10" />
        <path d="M112 58h10" />
        <path d="M50 28l7 7" />
        <path d="M103 81l7 7" />
        <path d="M110 28l-7 7" />
        <path d="M57 81l-7 7" />
      </g>
      <rect x="58" y="78" width="44" height="22" rx="6" fill="#ffffff" stroke="#142033" strokeWidth="4" />
      <rect x="102" y="84" width="6" height="10" rx="2" fill="#142033" />
      <rect x="64" y="84" width="24" height="10" rx="3" fill="#376cbe" />
    </svg>
  );
}

export default function EnergyFlip() {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="dd-energy">
      <button
        type="button"
        className={"dd-energy-card" + (flipped ? " is-flipped" : "")}
        aria-pressed={flipped}
        onClick={() => setFlipped((value) => !value)}
      >
        <span className="dd-energy-face dd-energy-front">
          <DrainerArt />
          <span className="dd-energy-label">Drainer</span>
          <span className="dd-energy-hint">Tap to flip</span>
        </span>
        <span className="dd-energy-face dd-energy-back">
          <DriverArt />
          <span className="dd-energy-label">Driver</span>
          <span className="dd-energy-hint">Tap to flip back</span>
        </span>
      </button>
      <p className="dd-energy-copy">
        {flipped
          ? "A driver gives energy back. Make more room for those."
          : "A drainer leaks energy. Tap the cup to flip it into a driver."}
      </p>
    </div>
  );
}
