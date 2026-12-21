import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { posterForLesson } from "./LessonVideo";

export type CarouselItem = {
  id: string;
  day: number;
  /** Short lesson label, e.g. "Lesson 1" or "Evening Message". */
  label: string;
  title: string;
  duration?: string;
  locked?: boolean;
  /** Short lock note, e.g. an unlock date. */
  lockNote?: string;
  completed?: boolean;
};

type VideoCarouselProps = {
  items: CarouselItem[];
  /** Highlights the slide currently playing (course view). */
  activeId?: string | null;
  onSelect: (item: CarouselItem, index: number) => void;
  ariaLabel?: string;
  /** Optional right-aligned content for the header row. */
  aside?: ReactNode;
};

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-4 w-4" aria-hidden="true">
      <path d="M8 5.14v14l11-7-11-7z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2.2" />
      <path d="M8.2 10.5V7.8a3.8 3.8 0 017.6 0v2.7" strokeLinecap="round" />
    </svg>
  );
}

export default function VideoCarousel({
  items,
  activeId = null,
  onSelect,
  ariaLabel = "Course videos",
  aside,
}: VideoCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const slides = Array.from(track.querySelectorAll<HTMLElement>("[data-slide]"));
    if (!slides.length) return;
    const left = track.scrollLeft;
    let nearest = 0;
    let best = Number.POSITIVE_INFINITY;
    slides.forEach((slide, index) => {
      const distance = Math.abs(slide.offsetLeft - track.offsetLeft - left);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    const atEnd = left + track.clientWidth >= track.scrollWidth - 4;
    setPosition(atEnd ? slides.length - 1 : nearest);
    setCanPrev(left > 4);
    setCanNext(!atEnd);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    measure();
    track.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      track.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure, items.length]);

  // Keep the playing lesson in view when it changes.
  useEffect(() => {
    if (!activeId) return;
    const track = trackRef.current;
    if (!track) return;
    const index = items.findIndex((item) => item.id === activeId);
    const slide = track.querySelectorAll<HTMLElement>("[data-slide]")[index];
    if (!slide) return;
    const target = slide.offsetLeft - track.offsetLeft;
    if (target < track.scrollLeft - 2 || target > track.scrollLeft + track.clientWidth - slide.clientWidth) {
      track.scrollTo({ left: target, behavior: "smooth" });
    }
  }, [activeId, items]);

  function scrollByPage(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.querySelector<HTMLElement>("[data-slide]");
    const step = slide ? (slide.offsetWidth + 16) * Math.max(1, Math.floor(track.clientWidth / (slide.offsetWidth + 16)) - 1) : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  return (
    <div className="dd-carousel-wrap">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm tabular-nums text-cream/60" aria-live="polite">
          <span className="text-cream">{position + 1}</span> / {items.length}
        </p>
        <div className="flex items-center gap-3">
          {aside}
          <div className="dd-carousel-arrows hidden items-center gap-2 md:flex">
            <button
              type="button"
              className="dd-carousel-arrow"
              onClick={() => scrollByPage(-1)}
              disabled={!canPrev}
              aria-label="Previous videos"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M14.5 5.5L8 12l6.5 6.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              className="dd-carousel-arrow"
              onClick={() => scrollByPage(1)}
              disabled={!canNext}
              aria-label="Next videos"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="M9.5 5.5L16 12l-6.5 6.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="dd-carousel mt-4"
        role="list"
        aria-label={ariaLabel}
        tabIndex={0}
      >
        {items.map((item, index) => {
          const active = activeId === item.id;
          const locked = Boolean(item.locked);
          return (
            <div key={item.id} role="listitem" data-slide className="dd-carousel-slide">
              <button
                type="button"
                onClick={() => onSelect(item, index)}
                aria-current={active ? "true" : undefined}
                aria-label={
                  "Day " + item.day + ", " + item.label + ": " + item.title +
                  (locked ? " (locked" + (item.lockNote ? ", " + item.lockNote : "") + ")" : "")
                }
                className={"dd-carousel-card group" + (active ? " is-active" : "") + (locked ? " is-locked" : "")}
              >
                <span className="dd-carousel-thumb">
                  <img
                    src={posterForLesson(item.id)}
                    alt=""
                    width={880}
                    height={495}
                    loading={index < 3 ? "eager" : "lazy"}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                  <span className="dd-carousel-shade" aria-hidden="true" />
                  {item.duration ? <span className="dd-carousel-duration">{item.duration}</span> : null}
                  {item.completed ? (
                    <span className="dd-carousel-done" aria-label="Completed">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                        <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  ) : null}
                  <span className={"dd-carousel-badge" + (locked ? " is-lock" : "")} aria-hidden="true">
                    {locked ? <LockIcon /> : <PlayIcon />}
                  </span>
                </span>
                <span className="dd-carousel-meta">
                  <span className="dd-carousel-kicker">
                    Day&nbsp;{item.day} <span aria-hidden="true">·</span> {item.label}
                  </span>
                  <span className="dd-carousel-title">{item.title}</span>
                  {locked && item.lockNote ? <span className="dd-carousel-locknote">{item.lockNote}</span> : null}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
