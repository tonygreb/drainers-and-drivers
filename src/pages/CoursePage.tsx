import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CourseLock from "../components/CourseLock";
import Layout from "../components/Layout.tsx";
import LessonVideo from "../components/LessonVideo";
import { fetchCourse, saveProgress, saveTimeZone, type CourseState } from "../lib/api";
import { DEFAULT_TIMEZONE } from "../lib/timezones";
import TimeZoneSelect from "../components/TimeZoneSelect";
import { loadLocalProgress, saveLocalProgress } from "../lib/progress";
import {
  COURSE_DAYS,
  VIDEO_LESSON_IDS,
  WORKBOOK_ASSET_PATH,
  WORKBOOK_BUTTON,
  WORKBOOK_DOWNLOAD_NAME,
  WORKBOOK_SUBTITLE,
  WORKBOOK_TITLE,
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

function formatUnlock(
  enrolledAt: string,
  day: number,
  timeZone: string,
): string {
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

  async function signOut() {
    try {
      await fetch("/api/signout", { method: "POST", credentials: "include" });
    } catch {
      // Even if the request fails, send the student back to the start page.
    }
    window.location.assign("/");
  }

  const allVideosDone = useMemo(
    () => VIDEO_LESSON_IDS.every((id) => completed.includes(id)),
    [completed],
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

  return (
    <Layout
      dark
      courseSignedIn={Boolean(course && !locked && !preview)}
      onSignOut={() => {
        void signOut();
      }}
    >
      <div className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        {preview ? (
          <p className="mb-6 rounded-2xl border hairline bg-charcoal-2 border-white/10 px-4 py-3 text-sm text-cream/65">
            Preview mode. This demo does not load real enrollment data or protected course files.
          </p>
        ) : null}

        {loading ? <p className="text-cream/65">Loading your course...</p> : null}

        {locked ? <CourseLock notice={notice} /> : null}

        {course && !locked ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze">
              Drainers and Drivers
            </p>
            <h1 className="mt-3 font-serif text-5xl">
              {course.firstName ? `Welcome, ${course.firstName}.` : "Welcome."}
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-cream/65">
              Watch each lesson as it unlocks, use the workbook, and mark each piece
              complete as you go.
            </p>

            <div className="mt-5 flex max-w-sm flex-col">
              <TimeZoneSelect
                id="course-timezone"
                value={course.timezone || DEFAULT_TIMEZONE}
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

            {preview ? (
              <div className="mt-8 flex flex-col gap-2 rounded-3xl border hairline bg-charcoal px-5 py-5 text-cream sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-bronze-2">Workbook</p>
                  <p className="mt-1 font-serif text-3xl">{WORKBOOK_TITLE}</p>
                  <p className="mt-1 text-sm text-cream/70">{WORKBOOK_SUBTITLE}</p>
                </div>
                <span className="text-sm text-cream/70">Available after email confirmation</span>
              </div>
            ) : (
              <a
                href={WORKBOOK_ASSET_PATH}
                download={WORKBOOK_DOWNLOAD_NAME}
                className="mt-8 flex flex-col gap-2 rounded-3xl border hairline bg-charcoal px-5 py-5 text-cream sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-bronze-2">Workbook</p>
                  <p className="mt-1 font-serif text-3xl">{WORKBOOK_TITLE}</p>
                  <p className="mt-1 text-sm text-cream/70">{WORKBOOK_SUBTITLE}</p>
                </div>
                <span className="inline-flex rounded-full bg-bronze px-4 py-2 text-sm font-semibold text-charcoal">
                  {WORKBOOK_BUTTON}
                </span>
              </a>
            )}

            <div className="mt-10 space-y-6">
              {COURSE_DAYS.map((day) => {
                const unlocked = day.day <= course.unlockedDay;
                const timeZone = course.timezone || DEFAULT_TIMEZONE;
                return (
                  <section
                    key={day.day}
                    className="rounded-3xl border border-white/10 bg-charcoal-2 p-4 sm:p-6"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-sm text-bronze">Day {day.day}</p>
                        <h2 className="font-serif text-4xl">{day.theme}</h2>
                      </div>
                      <p className="text-sm text-cream/65">
                        {unlocked ? "Unlocked" : `Unlocks ${formatUnlock(course.enrolledAt, day.day, timeZone)}`}
                      </p>
                    </div>
                    <p className="mt-3 text-cream/65">{day.summary}</p>

                    {unlocked ? (
                      <div className="mt-6 space-y-6">
                        {day.lessons.map((lesson) => (
                          <article
                            key={lesson.id}
                            className="rounded-2xl border border-white/10 bg-charcoal p-4 sm:p-5"
                          >
                            <div className="flex min-h-9 items-center justify-between gap-3">
                              <h3 className="min-w-0 font-serif text-2xl leading-tight text-cream">
                                {lesson.title}
                              </h3>
                              <label
                                className={
                                  "inline-flex h-9 shrink-0 cursor-pointer select-none items-center gap-2 rounded-full border px-3 text-sm transition " +
                                  (completed.includes(lesson.id)
                                    ? "border-bronze/60 bg-bronze/15 text-bronze-2"
                                    : "border-white/15 text-cream/70 hover:border-bronze/50 hover:text-cream")
                                }
                              >
                                <input
                                  type="checkbox"
                                  className="h-4 w-4 accent-[#c89b3c]"
                                  checked={completed.includes(lesson.id)}
                                  onChange={() => {
                                    void toggleLesson(lesson.id);
                                  }}
                                />
                                Complete
                              </label>
                            </div>
                            {lesson.kind === "video" ? (
                              <LessonVideo lessonId={lesson.id} preview={preview} title={lesson.title} />
                            ) : preview ? (
                              <p className="mt-4 text-sm text-cream/65">
                                The workbook download unlocks after you confirm your email.
                              </p>
                            ) : (
                              <a
                                href={WORKBOOK_ASSET_PATH}
                                download={WORKBOOK_DOWNLOAD_NAME}
                                className="mt-4 inline-flex rounded-full border hairline px-4 py-2 text-sm"
                              >
                                {WORKBOOK_BUTTON}
                              </a>
                            )}
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-6 rounded-2xl border border-dashed hairline bg-charcoal border-white/15 px-4 py-5">
                        <p className="font-medium">This day is still locked.</p>
                        <p className="mt-2 text-sm text-cream/65">
                          It opens on {formatUnlock(course.enrolledAt, day.day, timeZone)}. The next day will also arrive in
                          your inbox automatically.
                        </p>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>

            {course.unlockedDay >= 5 ? (
              <section className="mt-10 rounded-3xl bg-charcoal px-5 py-8 text-cream sm:px-8">
                <p className="text-xs uppercase tracking-[0.16em] text-bronze-2">
                  {allVideosDone ? "Day 5 complete" : "Day 5"}
                </p>
                <h2 className="mt-3 font-serif text-4xl">Keep the practice going.</h2>
                <p className="mt-4 max-w-2xl text-cream/75">
                  {allVideosDone
                    ? "You finished the Master Class and can come back to any lesson or your workbook whenever you need a fresh audit."
                    : "Finish Day 5, then come back to any lesson or your workbook whenever you need a fresh audit."}
                </p>
                <a
                  href={WORKBOOK_ASSET_PATH}
                  download={WORKBOOK_DOWNLOAD_NAME}
                  className="mt-6 inline-flex rounded-full bg-bronze px-4 py-2 text-sm font-semibold text-charcoal"
                >
                  {WORKBOOK_BUTTON}
                </a>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </Layout>
  );
}
