import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CourseLock from "../components/CourseLock";
import Layout from "../components/Layout.tsx";
import LessonVideo, { posterForLesson } from "../components/LessonVideo";
import VideoCarousel, { type CarouselItem } from "../components/VideoCarousel";
import { fetchCourse, saveProgress, saveTimeZone, type CourseState } from "../lib/api";
import { DEFAULT_TIMEZONE } from "../lib/timezones";
import TimeZoneSelect from "../components/TimeZoneSelect";
import { loadLocalProgress, saveLocalProgress } from "../lib/progress";
import { VIDEO_CATALOG, catalogFor } from "../lib/videoCatalog";
import {
  WORKBOOK_ASSET_PATH,
  WORKBOOK_BUTTON,
  WORKBOOK_DOWNLOAD_NAME,
  unlockDateForDay,
} from "../../shared/course";

const PREVIEW_STATE: CourseState = {
  firstName: "Friend",
  enrolledAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
  unlockedDay: 5,
  completedAt: null,
  completedLessons: [],
  preview: true,
};

function formatUnlock(enrolledAt: string, day: number, timeZone: string): string {
  const date = unlockDateForDay(enrolledAt, day, timeZone);
  if (!date) return "soon";
  return new Date(Date.UTC(date.year, date.month - 1, date.day, 12)).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function confirmNotice(value: string | null): string {
  if (value === "expired") {
    return "That confirmation link has expired. Request a fresh email below.";
  }
  if (value === "invalid") {
    return "That confirmation link is not valid. Request a fresh email below.";
  }
  return "";
}

export default function CoursePage() {
  const [params] = useSearchParams();
  const preview = params.get("preview") === "1";
  const notice = confirmNotice(params.get("confirm"));
  const storageKey = preview ? "preview" : "session";

  const [course, setCourse] = useState<CourseState | null>(preview ? PREVIEW_STATE : null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [loading, setLoading] = useState(!preview);
  const [tzStatus, setTzStatus] = useState("");
  const [activeId, setActiveId] = useState<string>(VIDEO_CATALOG[0].id);

  async function changeTimeZone(next: string) {
    if (!course) return;
    const previous = course.timezone;
    setCourse({ ...course, timezone: next });
    setTzStatus("Saving...");
    if (preview) {
      setTzStatus("Preview mode does not save changes.");
      return;
    }
    try {
      const saved = await saveTimeZone(next);
      setCourse((current) => (current ? { ...current, timezone: saved } : current));
      setTzStatus("Saved. Your daily emails will follow this time zone.");
    } catch (err) {
      setCourse((current) => (current ? { ...current, timezone: previous } : current));
      setTzStatus(err instanceof Error ? err.message : "Could not save your time zone.");
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (preview) {
        setCourse(PREVIEW_STATE);
        setCompleted(loadLocalProgress("preview"));
        setLocked(false);
        setLoading(false);
        return;
      }

      try {
        const state = await fetchCourse();
        if (cancelled) return;
        const local = loadLocalProgress("session");
        const merged = [...new Set([...state.completedLessons, ...local])];
        setCourse(state);
        setCompleted(merged);
        setLocked(false);
      } catch {
        if (cancelled) return;
        setCourse(null);
        setLocked(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [preview]);

  // Start on the first lesson of the newest unlocked day that is not finished yet.
  useEffect(() => {
    if (!course) return;
    const unlocked = VIDEO_CATALOG.filter((entry) => entry.day <= course.unlockedDay);
    const next = unlocked.find((entry) => !completed.includes(entry.id)) ?? unlocked[unlocked.length - 1];
    if (next) setActiveId(next.id);
    // Only run when the course itself loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.enrolledAt, course?.unlockedDay]);

  async function signOut() {
    try {
      await fetch("/api/signout", { method: "POST", credentials: "include" });
    } catch {
      // Even if the request fails, send the student back to the start page.
    }
    window.location.assign("/");
  }

  const unlockedVideos = useMemo(
    () => (course ? VIDEO_CATALOG.filter((entry) => entry.day <= course.unlockedDay) : []),
    [course],
  );
  const allVideosDone = useMemo(
    () => unlockedVideos.length > 0 && unlockedVideos.every((entry) => completed.includes(entry.id)),
    [unlockedVideos, completed],
  );

  async function toggleLesson(lessonId: string) {
    const next = completed.includes(lessonId)
      ? completed.filter((id) => id !== lessonId)
      : [...completed, lessonId];
    setCompleted(next);
    saveLocalProgress(storageKey, next);
    if (!preview) {
      try {
        await saveProgress(next);
      } catch {
        // Local progress remains available if the network request fails.
      }
    }
  }

  const timeZone = course?.timezone || DEFAULT_TIMEZONE;
  const active = catalogFor(activeId) ?? VIDEO_CATALOG[0];
  const activeUnlocked = course ? active.day <= course.unlockedDay : false;
  const activeIndex = VIDEO_CATALOG.findIndex((entry) => entry.id === active.id);
  const nextEntry = VIDEO_CATALOG[activeIndex + 1];
  const nextUnlocked = Boolean(course && nextEntry && nextEntry.day <= course.unlockedDay);

  const items: CarouselItem[] = VIDEO_CATALOG.map((entry) => {
    const unlocked = course ? entry.day <= course.unlockedDay : false;
    return {
      id: entry.id,
      day: entry.day,
      label: entry.label,
      title: entry.title,
      duration: entry.duration,
      locked: !unlocked,
      lockNote: !unlocked && course ? "Unlocks " + formatUnlock(course.enrolledAt, entry.day, timeZone) : undefined,
      completed: completed.includes(entry.id),
    };
  });

  function selectLesson(item: CarouselItem) {
    setActiveId(item.id);
    window.setTimeout(() => {
      document.getElementById("course-player")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  }

  return (
    <Layout
      dark
      courseSignedIn={Boolean(course && !locked && !preview)}
      onSignOut={() => {
        void signOut();
      }}
    >
      <div className="mx-auto max-w-5xl overflow-hidden px-5 py-8 sm:py-12">
        {preview ? (
          <p className="mb-6 rounded-2xl border hairline bg-charcoal-2 border-white/10 px-4 py-3 text-sm text-cream/65">
            Preview mode. This demo does not load real enrollment data or protected course files.
          </p>
        ) : null}

        {loading ? <p className="text-cream/65">Loading your course...</p> : null}

        {locked ? <CourseLock notice={notice} /> : null}

        {course && !locked ? (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">
                  Drainers and Drivers
                </p>
                <h1 className="mt-2 font-serif text-4xl sm:text-5xl">
                  {course.firstName ? "Welcome, " + course.firstName + "." : "Welcome."}
                </h1>
                <p className="mt-2 text-base text-cream/65">
                  {course.unlockedDay >= 5
                    ? "All five days are open, so you can watch any lesson below."
                    : "Day " + course.unlockedDay + " is open now, and Day " + (course.unlockedDay + 1) + " opens " +
                      formatUnlock(course.enrolledAt, course.unlockedDay + 1, timeZone) + "."}
                </p>
              </div>
              <div className="w-full max-w-xs">
                <TimeZoneSelect
                  id="course-timezone"
                  value={timeZone}
                  onChange={(next) => {
                    void changeTimeZone(next);
                  }}
                />
                {tzStatus ? (
                  <p className="mt-1 text-xs text-cream/60" role="status">
                    {tzStatus}
                  </p>
                ) : null}
              </div>
            </div>

            {/* FOCUSED PLAYER */}
            <section id="course-player" className="mt-8 scroll-mt-24" aria-label="Lesson player">
              <div className="flex items-end justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">
                    Day&nbsp;{active.day} <span aria-hidden="true">·</span> {active.label}
                    {active.duration ? <span className="text-cream/50"> <span aria-hidden="true">·</span> {active.duration}</span> : null}
                  </p>
                  <h2 className="mt-1 font-serif text-3xl leading-tight text-cream sm:text-4xl">{active.title}</h2>
                </div>
              </div>

              {activeUnlocked ? (
                <LessonVideo key={active.id} lessonId={active.id} preview={preview} title={active.title} />
              ) : (
                <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-2xl bg-charcoal-2">
                  <img
                    src={posterForLesson(active.id)}
                    alt=""
                    className="h-full w-full object-cover opacity-35"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/60 text-cream">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
                        <rect x="5" y="10.5" width="14" height="10" rx="2.2" />
                        <path d="M8.2 10.5V7.8a3.8 3.8 0 017.6 0v2.7" strokeLinecap="round" />
                      </svg>
                    </span>
                    <p className="mt-3 font-medium text-cream">Day&nbsp;{active.day} is still locked.</p>
                    <p className="mt-1 text-sm text-cream/70">
                      It opens on {formatUnlock(course.enrolledAt, active.day, timeZone)}, and it will also arrive in your inbox.
                    </p>
                  </div>
                </div>
              )}

              {activeUnlocked ? (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <label
                    className={
                      "inline-flex h-9 cursor-pointer select-none items-center gap-2 rounded-full border px-3 text-sm transition " +
                      (completed.includes(active.id)
                        ? "border-bronze/60 bg-bronze/15 text-bronze-2"
                        : "border-white/15 text-cream/70 hover:border-bronze/50 hover:text-cream")
                    }
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[#c89b3c]"
                      checked={completed.includes(active.id)}
                      onChange={() => {
                        void toggleLesson(active.id);
                      }}
                    />
                    Mark complete
                  </label>
                  {nextEntry ? (
                    <button
                      type="button"
                      onClick={() => selectLesson({ id: nextEntry.id, day: nextEntry.day, label: nextEntry.label, title: nextEntry.title })}
                      className="inline-flex items-center gap-1.5 text-sm text-cream/70 underline-offset-4 hover:text-cream hover:underline"
                    >
                      {nextUnlocked ? "Next lesson" : "See what comes next"} <span aria-hidden="true">→</span>
                    </button>
                  ) : allVideosDone ? (
                    <p className="text-sm text-bronze-2">You finished the Master Class.</p>
                  ) : null}
                </div>
              ) : null}
            </section>

            {/* ALL 10 VIDEOS IN ONE CAROUSEL */}
            <section className="mt-10" aria-label="All course videos">
              <h2 className="mb-3 font-serif text-2xl text-cream sm:text-3xl">All lessons</h2>
              <VideoCarousel items={items} activeId={active.id} onSelect={selectLesson} ariaLabel="All 10 course videos" />
            </section>

            {/* WORKBOOK: one subtle download */}
            <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-cream/65">Your companion workbook covers all five days.</p>
              {preview ? (
                <span className="text-sm text-cream/55">Available after email confirmation</span>
              ) : (
                <a
                  href={WORKBOOK_ASSET_PATH}
                  download={WORKBOOK_DOWNLOAD_NAME}
                  className="inline-flex h-10 w-fit items-center gap-2 rounded-full border border-white/20 px-4 text-sm font-medium text-cream transition hover:border-bronze/60"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
                    <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {WORKBOOK_BUTTON}
                </a>
              )}
            </div>
          </>
        ) : null}
      </div>
    </Layout>
  );
}
