import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { fetchVideoUrl } from "../lib/api";

type LessonVideoProps = {
  lessonId: string;
  preview?: boolean;
  title?: string;
};

// Poster stills shown before play. iPhone renders a <video> without a poster
// as an empty black box, so every lesson gets its own real frame from that video.
const POSTERS: Record<string, string> = {
  "day1-main": "/images/lesson-01-day1-main.webp",
  "day1-evening": "/images/lesson-02-day1-evening.webp",
  "day2-main": "/images/lesson-03-day2-main.webp",
  "day2-evening": "/images/lesson-04-day2-evening.webp",
  "day3-main": "/images/lesson-05-day3-main.webp",
  "day3-evening": "/images/lesson-06-day3-evening.webp",
  "day4-main": "/images/lesson-07-day4-main.webp",
  "day4-evening": "/images/lesson-08-day4-evening.webp",
  "day5-main": "/images/lesson-09-day5-main.webp",
  "day5-special": "/images/lesson-10-day5-special.webp",
};

export function posterForLesson(lessonId: string): string {
  return POSTERS[lessonId] ?? POSTERS["day1-main"];
}

type IOSVideo = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
  webkitExitFullscreen?: () => void;
  webkitDisplayingFullscreen?: boolean;
};

type FsElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
type FsDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m + ":" + String(s).padStart(2, "0");
}

const blockMenu = (event: MouseEvent) => event.preventDefault();

function Player({ src, poster, label }: { src: string; poster: string; label: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [failed, setFailed] = useState(false);

  const scheduleHide = useCallback(() => {
    window.clearTimeout(hideTimer.current);
    setControlsVisible(true);
    hideTimer.current = window.setTimeout(() => {
      const video = videoRef.current;
      if (video && !video.paused) setControlsVisible(false);
    }, 2800);
  }, []);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  useEffect(() => {
    const sync = () => {
      const doc = document as FsDocument;
      const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement || null;
      const video = videoRef.current as IOSVideo | null;
      setFullscreen(Boolean((fsEl && fsEl === containerRef.current) || video?.webkitDisplayingFullscreen));
    };
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("webkitfullscreenchange", sync);
    const video = videoRef.current;
    video?.addEventListener("webkitbeginfullscreen", sync);
    video?.addEventListener("webkitendfullscreen", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("webkitfullscreenchange", sync);
      video?.removeEventListener("webkitbeginfullscreen", sync);
      video?.removeEventListener("webkitendfullscreen", sync);
    };
  }, []);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
    scheduleHide();
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    scheduleHide();
  }

  function toggleRate() {
    const video = videoRef.current;
    if (!video) return;
    const next = rate === 1 ? 1.5 : 1;
    video.playbackRate = next;
    setRate(next);
    scheduleHide();
  }

  function toggleFullscreen() {
    const container = containerRef.current as FsElement | null;
    const video = videoRef.current as IOSVideo | null;
    const doc = document as FsDocument;
    if (!container || !video) return;
    const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement || null;
    if (fsEl) {
      if (doc.exitFullscreen) void doc.exitFullscreen();
      else doc.webkitExitFullscreen?.();
    } else if (video.webkitDisplayingFullscreen) {
      video.webkitExitFullscreen?.();
    } else if (container.requestFullscreen) {
      container.requestFullscreen().catch(() => video.webkitEnterFullscreen?.());
    } else if (container.webkitRequestFullscreen) {
      container.webkitRequestFullscreen();
    } else if (video.webkitEnterFullscreen) {
      // iPhone Safari only supports fullscreen on the video element itself.
      video.webkitEnterFullscreen();
    }
    scheduleHide();
  }

  function seek(value: number) {
    const video = videoRef.current;
    if (!video || !Number.isFinite(value)) return;
    video.currentTime = value;
    setCurrent(value);
    scheduleHide();
  }

  const progress = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;
  const showBar = controlsVisible || !playing;

  return (
    <div
      ref={containerRef}
      className={
        "dd-player relative mt-4 w-full overflow-hidden bg-black " +
        (fullscreen ? "dd-player-fs flex h-full items-center justify-center" : "aspect-video rounded-2xl")
      }
      onContextMenu={blockMenu}
      onMouseMove={scheduleHide}
    >
      <video
        ref={videoRef}
        className="dd-player-video h-full w-full object-contain"
        playsInline
        preload="metadata"
        poster={poster}
        src={src}
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        disableRemotePlayback
        onContextMenu={blockMenu}
        onClick={togglePlay}
        onPlay={() => {
          setPlaying(true);
          setStarted(true);
          scheduleHide();
        }}
        onPause={() => {
          setPlaying(false);
          setControlsVisible(true);
        }}
        onEnded={() => {
          setPlaying(false);
          setControlsVisible(true);
        }}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          e.currentTarget.playbackRate = rate;
        }}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        onRateChange={(e) => setRate(e.currentTarget.playbackRate)}
        onError={() => setFailed(true)}
        aria-label={label}
      >
        Your browser does not support the video tag.
      </video>

      {!started ? (
        <button
          type="button"
          className="dd-player-start absolute inset-0 flex items-center justify-center"
          onClick={togglePlay}
          onContextMenu={blockMenu}
          aria-label={"Play " + label}
        >
          <img
            src={poster}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
          <span className="dd-player-big absolute inset-0 bg-black/20" aria-hidden="true" />
          <span className="dd-player-bigplay relative flex h-16 w-16 items-center justify-center rounded-full bg-bronze text-charcoal shadow-[0_12px_40px_rgba(0,0,0,0.55)] transition hover:bg-bronze-2 sm:h-[72px] sm:w-[72px]">
            <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor" aria-hidden="true">
              <path d="M8 5.14v13.72L19 12 8 5.14z" />
            </svg>
          </span>
        </button>
      ) : null}

      {started ? (
      <div
        className={
          "dd-player-bar absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-2 pb-1.5 pt-8 transition-opacity duration-300 sm:px-3 " +
          (showBar ? "opacity-100" : "pointer-events-none opacity-0")
        }
      >
        <div className="flex items-center gap-2 px-1">
          <input
            type="range"
            className="dd-player-seek min-w-0 flex-1"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(current, duration || 0)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek video"
            aria-valuetext={formatTime(current) + " of " + formatTime(duration)}
            style={{
              background:
                "linear-gradient(to right, #c89b3c 0%, #c89b3c " +
                progress +
                "%, rgba(245,242,235,0.28) " +
                progress +
                "%, rgba(245,242,235,0.28) 100%)",
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              className="dd-player-btn"
              onClick={togglePlay}
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.14v13.72L19 12 8 5.14z" />
                </svg>
              )}
            </button>
            <button
              type="button"
              className="dd-player-btn"
              onClick={toggleMute}
              aria-label={muted ? "Unmute" : "Mute"}
              aria-pressed={muted}
            >
              {muted ? (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M4 9v6h4l5 4V5L8 9H4z" />
                  <path d="M16.5 9.5l5 5m0-5l-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M4 9v6h4l5 4V5L8 9H4z" />
                  <path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                </svg>
              )}
            </button>
            <span className="ml-1 whitespace-nowrap text-xs tabular-nums text-cream/85" aria-live="off">
              {formatTime(current)} / {formatTime(duration)}
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              className="dd-player-speed"
              onClick={toggleRate}
              aria-label={"Playback speed " + (rate === 1 ? "1x" : "1.5x") + ", tap to switch to " + (rate === 1 ? "1.5x" : "1x")}
            >
              {rate === 1.5 ? "1.5x" : "1x"}
            </button>
            <button
              type="button"
              className="dd-player-btn"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {fullscreen ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      ) : null}

      {failed ? (
        <p className="absolute inset-x-0 top-3 text-center text-sm text-bronze-2">
          This video could not be loaded. Refresh the page to try again.
        </p>
      ) : null}
    </div>
  );
}

export default function LessonVideo({ lessonId, preview = false, title }: LessonVideoProps) {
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

  return <Player src={src} poster={poster} label={title ? title.replace(/\u00a0/g, " ") : "lesson video"} />;
}
