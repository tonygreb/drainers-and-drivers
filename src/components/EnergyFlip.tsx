import { useEffect, useState } from "react";

const SOUND_KEY = "dd-flip-sound";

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

function prefersReducedMotion() {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("dd-a11y-reduce")
  );
}

function readMuted() {
  try {
    const saved = localStorage.getItem(SOUND_KEY);
    if (saved === "muted") return true;
    if (saved === "on") return false;
  } catch {
    // Storage can be unavailable. Fall through to the motion preference.
  }
  return prefersReducedMotion();
}

let audioContext: AudioContext | null = null;

function getAudioContext() {
  const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioContext) audioContext = new AudioCtx();
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

function playFlipSound(rising: boolean) {
  const audio = getAudioContext();
  if (!audio) return;

  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(rising ? 240 : 620, now);
  osc.frequency.exponentialRampToValueAtTime(rising ? 740 : 170, now + 0.28);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.15, now + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.36);

  if (!rising) return;

  const pop = audio.createOscillator();
  const popGain = audio.createGain();
  pop.type = "triangle";
  pop.frequency.setValueAtTime(920, now + 0.16);
  popGain.gain.setValueAtTime(0.0001, now + 0.16);
  popGain.gain.exponentialRampToValueAtTime(0.12, now + 0.18);
  popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
  pop.connect(popGain);
  popGain.connect(audio.destination);
  pop.start(now + 0.16);
  pop.stop(now + 0.34);
}

export default function EnergyFlip() {
  const [flipped, setFlipped] = useState(false);
  const [muted, setMuted] = useState(readMuted);

  useEffect(() => {
    setMuted(readMuted());
  }, []);

  function toggleMute() {
    setMuted((current) => {
      const next = !current;
      try {
        localStorage.setItem(SOUND_KEY, next ? "muted" : "on");
      } catch {
        // Keep the in-memory choice if storage is blocked.
      }
      return next;
    });
  }

  function flip() {
    const next = !flipped;
    setFlipped(next);
    if (!muted) playFlipSound(next);
  }

  return (
    <div className="dd-energy">
      <div className="dd-energy-stage">
        <button
          type="button"
          className={"dd-energy-card" + (flipped ? " is-flipped" : "")}
          aria-pressed={flipped}
          onClick={flip}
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
        <button
          type="button"
          className="dd-energy-mute"
          aria-label={muted ? "Unmute flip sound" : "Mute flip sound"}
          aria-pressed={muted}
          onClick={toggleMute}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M4 9.5h3.2L12 5.8v12.4L7.2 14.5H4z" fill="currentColor" />
            {muted ? (
              <path d="M15 9.2 20 14.2M20 9.2 15 14.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <path d="M15.2 9.2a4 4 0 0 1 0 5.6M17.6 7a7 7 0 0 1 0 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>
      <p className="dd-energy-copy">
        {flipped
          ? "A driver gives energy back. Make more room for those."
          : "A drainer leaks energy. Tap the cup to flip it into a driver."}
      </p>
    </div>
  );
}
