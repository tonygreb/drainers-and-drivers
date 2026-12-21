import { useEffect, useState } from "react";
import { fetchVideoUrl } from "../lib/api";

type LessonVideoProps = {
  lessonId: string;
  preview?: boolean;
};

// Poster stills shown before play. iPhone renders a <video> without a poster
// as an empty black box, so every lesson gets a real frame from the class.
const POSTERS: Record<string, string> = {
  "day1-main": "/images/day-1.webp",
  "day1-evening": "/images/day-1.webp",
  "day2-main": "/images/day-2.webp",
  "day2-evening": "/images/day-2.webp",
  "day3-main": "/images/day-3.webp",
  "day3-evening": "/images/day-3.webp",
  "day4-main": "/images/day-4.webp",
  "day4-evening": "/images/day-4.webp",
  "day5-main": "/images/day-5.webp",
  "day5-evening": "/images/day-5.webp",
  "day5-special": "/images/day-5.webp",
};

export function posterForLesson(lessonId: string): string {
  if (POSTERS[lessonId]) return POSTERS[lessonId];
  const match = /^day(\d)/.exec(lessonId);
  return match ? "/images/day-" + match[1] + ".webp" : "/images/day-1.webp";
}

export default function LessonVideo({ lessonId, preview = false }: LessonVideoProps) {
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState("");
  const poster = posterForLesson(lessonId);

  useEffect(() => {
    if (preview) return;
    let cancelled = false;

    async function load() {
      try {
        const url = await fetchVideoUrl(lessonId);
        if (!cancelled) {
          setSrc(url);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load this video.");
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [lessonId, preview]);

  if (preview) {
    return (
      <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-2xl bg-charcoal">
        <img src={poster} alt="" className="h-full w-full object-cover" loading="lazy" />
        <p className="absolute inset-x-0 bottom-0 bg-black/65 px-4 py-3 text-center text-sm text-cream/85">
          Preview mode does not load protected course videos.
        </p>
      </div>
    );
  }

  if (error) {
    return <p className="mt-4 text-sm text-bronze">{error}</p>;
  }

  if (!src) {
    return (
      <div
        className="relative mt-4 aspect-video w-full overflow-hidden rounded-2xl bg-charcoal"
        aria-busy="true"
      >
        <img src={poster} alt="" className="h-full w-full object-cover opacity-70" />
        <span className="sr-only">Loading video...</span>
      </div>
    );
  }

  return (
    <video
      className="mt-4 aspect-video w-full rounded-2xl bg-charcoal object-cover"
      controls
      playsInline
      preload="metadata"
      poster={poster}
      src={src}
    >
      Your browser does not support the video tag.
    </video>
  );
}
