import { useEffect, useState } from "react";

const SOUND_KEY = "dd-flip-sound";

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
  const AudioCtx =
    window.AudioContext ||
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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

function FlipArrow() {
  return (
    <svg className="v3-flip-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M4.5 12a7.5 7.5 0 0 1 12.7-5.4M19.5 12a7.5 7.5 0 0 1-12.7 5.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d="M16.2 3.8v4.2h4.2M7.8 20.2v-4.2H3.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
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
    <div className="v3-flip-stage">
      <button
        type="button"
        className="v3-sound-bar"
        aria-label={muted ? "Unmute flip sound" : "Mute flip sound"}
        aria-pressed={!muted}
        onClick={toggleMute}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
          {muted ? null : (
            <>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </>
          )}
        </svg>
        {muted ? "Sound off" : flipped ? "Flip chime played" : "Sound on"} · {flipped ? "Back of card" : "Tap card to flip"}
      </button>

      <button
        type="button"
        className={"v3-flip" + (flipped ? " is-flipped" : "")}
        aria-pressed={flipped}
        aria-label={flipped ? "Driver card. Tap to flip back to drainer." : "Drainer card. Tap to flip into a driver."}
        onClick={flip}
      >
        <span className="v3-flip-inner">
          <span className="v3-flip-face v3-flip-front">
            <span className="v3-card-top">
              <span className="v3-card-badge">Drainer</span>
              <span className="v3-meter">
                <span className="v3-meter-track"><span className="v3-meter-fill" /></span>
                <span className="v3-meter-pct">18%</span>
              </span>
            </span>
            <span className="v3-card-quote">Saying yes to everything that steals your morning.</span>
            <span className="v3-card-note">A drainer quietly leaks your focus before noon. Flip it to see the driver.</span>
            <span className="v3-card-action"><FlipArrow />Tap to flip into a driver</span>
          </span>
          <span className="v3-flip-face v3-flip-back">
            <span className="v3-card-top">
              <span className="v3-card-badge">Driver</span>
              <span className="v3-meter">
                <span className="v3-meter-track"><span className="v3-meter-fill" /></span>
                <span className="v3-meter-pct">100%</span>
              </span>
            </span>
            <span className="v3-card-quote">Protecting 20 minutes first thing so you own the day.</span>
            <span className="v3-card-note">A driver fuels your focus and gives you energy back. Build five days of these.</span>
            <span className="v3-card-action"><FlipArrow />Tap to flip back to drainer</span>
          </span>
        </span>
      </button>
    </div>
  );
}
