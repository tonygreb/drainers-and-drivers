import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

type TextSize = "normal" | "lg" | "xl";

type A11ySettings = {
  text: TextSize;
  contrast: boolean;
  readable: boolean;
  links: boolean;
  reduce: boolean;
};

const STORAGE_KEY = "dd-a11y-settings";
const DEFAULTS: A11ySettings = {
  text: "normal",
  contrast: false,
  readable: false,
  links: false,
  reduce: false,
};

type ToggleKey = "contrast" | "readable" | "links" | "reduce";

const TOGGLES: { key: ToggleKey; label: string }[] = [
  { key: "contrast", label: "High Contrast" },
  { key: "readable", label: "Readable Font" },
  { key: "links", label: "Highlight Links" },
  { key: "reduce", label: "Reduce Motion" },
];

const TEXT_SIZES: { value: TextSize; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "lg", label: "Large" },
  { value: "xl", label: "Extra Large" },
];

function loadSettings(): A11ySettings {
  const next: A11ySettings = { ...DEFAULTS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return next;
    const saved = JSON.parse(raw) as Partial<A11ySettings>;
    if (saved.text === "lg" || saved.text === "xl" || saved.text === "normal") next.text = saved.text;
    for (const key of ["contrast", "readable", "links", "reduce"] as ToggleKey[]) {
      if (typeof saved[key] === "boolean") next[key] = saved[key] as boolean;
    }
  } catch {
    // Ignore unreadable saved settings and fall back to defaults.
  }
  return next;
}

function applySettings(st: A11ySettings) {
  const root = document.documentElement;
  root.classList.toggle("dd-a11y-text-lg", st.text === "lg");
  root.classList.toggle("dd-a11y-text-xl", st.text === "xl");
  if (st.text === "lg") root.style.zoom = "1.15";
  else if (st.text === "xl") root.style.zoom = "1.3";
  else root.style.zoom = "";
  root.classList.toggle("dd-a11y-contrast", st.contrast);
  root.classList.toggle("dd-a11y-readable", st.readable);
  root.classList.toggle("dd-a11y-links", st.links);
  root.classList.toggle("dd-a11y-reduce", st.reduce);
}

export default function AccessibilityWidget() {
  const [settings, setSettings] = useState<A11ySettings>(loadSettings);
  const [open, setOpen] = useState(false);
  const tabRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    applySettings(settings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Storage may be unavailable; settings still apply for this visit.
    }
  }, [settings]);

  const closePanel = useCallback(() => {
    setOpen(false);
    const target = lastFocus.current ?? tabRef.current;
    window.setTimeout(() => target?.focus(), 0);
  }, []);

  const openPanel = useCallback(() => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  useEffect(() => {
    function onOpen() {
      openPanel();
    }
    window.addEventListener("dd-a11y-open", onOpen);
    return () => window.removeEventListener("dd-a11y-open", onOpen);
  }, [openPanel]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>("button, a[href]");
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closePanel]);

  return (
    <>
      <button
        ref={tabRef}
        type="button"
        className="dd-a11y-tab"
        aria-label="Accessibility options"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="dd-a11y-panel"
        onClick={() => (open ? closePanel() : openPanel())}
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

      <div className="dd-a11y-backdrop" hidden={!open} onClick={closePanel} />

      <div
        ref={panelRef}
        id="dd-a11y-panel"
        className="dd-a11y-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Accessibility Options"
        hidden={!open}
      >
        <div className="dd-a11y-head">
          <h2 className="dd-a11y-title">Accessibility Options</h2>
          <button
            ref={closeRef}
            type="button"
            className="dd-a11y-close"
            aria-label="Close accessibility options"
            onClick={closePanel}
          >
            &times;
          </button>
        </div>

        <fieldset className="dd-a11y-group">
          <legend className="dd-a11y-label">Text Size</legend>
          <div className="dd-a11y-seg">
            {TEXT_SIZES.map((size) => (
              <button
                key={size.value}
                type="button"
                aria-pressed={settings.text === size.value}
                onClick={() => setSettings((s) => ({ ...s, text: size.value }))}
              >
                {size.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="dd-a11y-group">
          {TOGGLES.map((toggle) => {
            const on = settings[toggle.key];
            return (
              <button
                key={toggle.key}
                type="button"
                className="dd-a11y-toggle"
                aria-pressed={on}
                onClick={() => setSettings((s) => ({ ...s, [toggle.key]: !s[toggle.key] }))}
              >
                <span>{toggle.label}</span>
                <span className="dd-a11y-state">{on ? "On" : "Off"}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="dd-a11y-reset"
          onClick={() => setSettings({ ...DEFAULTS })}
        >
          Reset Settings
        </button>

        <Link className="dd-a11y-link" to="/accessibility" onClick={closePanel}>
          Accessibility Statement
        </Link>
      </div>
    </>
  );
}
