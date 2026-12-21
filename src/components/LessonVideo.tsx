import { useEffect, useState } from "react";
import { fetchVideoUrl } from "../lib/api";

type LessonVideoProps = {
  lessonId: string;
  preview?: boolean;
};

export default function LessonVideo({ lessonId, preview = false }: LessonVideoProps) {
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState("");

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
      <p className="mt-4 rounded-2xl bg-charcoal px-4 py-8 text-center text-sm text-cream/70">
        Preview mode does not load protected course videos.
      </p>
    );
  }

  if (error) {
    return <p className="mt-4 text-sm text-bronze">{error}</p>;
  }

  if (!src) {
    return <p className="mt-4 text-sm text-muted">Loading video...</p>;
  }

  return (
    <video
      className="mt-4 aspect-video w-full rounded-2xl bg-charcoal"
      controls
      playsInline
      preload="metadata"
      src={src}
    >
      Your browser does not support the video tag.
    </video>
  );
}
