import { useEffect, useState } from "react";
import { posterForLesson } from "./LessonVideo";
import { VIDEO_CATALOG } from "../lib/videoCatalog";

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

export default function HeroMedia() {
  const reduceMotion = useReduceMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % VIDEO_CATALOG.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const active = VIDEO_CATALOG[activeIndex] ?? VIDEO_CATALOG[0];
  const stack = [0, 1, 2].map((offset) => VIDEO_CATALOG[(activeIndex + offset) % VIDEO_CATALOG.length]);

  return (
    <div className={"dd-hero-stage" + (reduceMotion ? " is-still" : "")} aria-hidden="true">
      <div className="dd-hero-course">
        <img src="/favicon.svg" alt="" width={36} height={36} />
        <span>Drainers and Drivers</span>
      </div>

      <div className="dd-hero-contrast">
        <div className="dd-hero-side is-drain">
          <p>Drainers</p>
          <span>What pulls your energy down</span>
        </div>
        <div className="dd-hero-side is-drive">
          <p>Drivers</p>
          <span>What gives energy back</span>
        </div>
      </div>

      <div className="dd-hero-stack">
        {stack.map((entry, index) => (
          <figure
            key={entry.id + "-" + index}
            className={"dd-hero-thumb" + (index === 0 ? " is-front" : "")}
            style={{ zIndex: 3 - index }}
          >
            <img
              src={posterForLesson(entry.id)}
              alt=""
              width={880}
              height={495}
              loading={index === 0 ? "eager" : "lazy"}
            />
            {index === 0 ? (
              <figcaption>
                Day {active.day} · {active.label}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </div>
  );
}
