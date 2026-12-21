import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CourseLock from "../components/CourseLock";
import Layout from "../components/Layout.tsx";
import LessonVideo from "../components/LessonVideo";
import { fetchCourse, saveProgress, type CourseState } from "../lib/api";
import { loadLocalProgress, saveLocalProgress } from "../lib/progress";
import {
  COURSE_DAYS,
  LINKS,
  VIDEO_LESSON_IDS,
  WORKBOOK_ASSET_PATH,
  WORKBOOK_BUTTON,
  WORKBOOK_DOWNLOAD_NAME,
  WORKBOOK_SUBTITLE,
  WORKBOOK_TITLE,
  unlockAtForDay,
} from "../../shared/course";

const PREVIEW_STATE: CourseState = {
  firstName: "Friend",
  enrolledAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
  unlockedDay: 5,
  completedAt: null,
  completedLessons: [],
  preview: true,
};

function formatUnlock(date: Date): string {
  return date.toLocaleString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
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
    <Layout dark>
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
              One day unlocks at a time. Watch the lessons, use the workbook, and mark each piece
              complete as you go.
            </p>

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
                const unlockAt = unlockAtForDay(course.enrolledAt, day.day);
                return (
                  <section
                    key={day.day}
                    className="rounded-3xl border hairline bg-charcoal-2 border-white/10 p-5 sm:p-6"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-sm text-bronze">Day {day.day}</p>
                        <h2 className="font-serif text-4xl">{day.theme}</h2>
                      </div>
                      <p className="text-sm text-cream/65">
                        {unlocked ? "Unlocked" : `Unlocks ${formatUnlock(unlockAt)}`}
                      </p>
                    </div>
                    <p className="mt-3 text-cream/65">{day.summary}</p>

                    {unlocked ? (
                      <div className="mt-6 space-y-6">
                        {day.lessons.map((lesson) => (
                          <article key={lesson.id} className="rounded-2xl bg-charcoal border border-white/10 p-4">
                            <div className="flex items-start justify-between gap-4">
                              <h3 className="font-medium">{lesson.title}</h3>
                              <label className="flex items-center gap-2 text-sm text-cream/65">
                                <input
                                  type="checkbox"
                                  checked={completed.includes(lesson.id)}
                                  onChange={() => {
                                    void toggleLesson(lesson.id);
                                  }}
                                />
                                Complete
                              </label>
                            </div>
                            {lesson.kind === "video" ? (
                              <LessonVideo lessonId={lesson.id} preview={preview} />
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
                          It opens on {formatUnlock(unlockAt)}. The next day will also arrive in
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
                  {allVideosDone ? "Day 5 complete" : "Day 5"}
                </p>
                <h2 className="mt-3 font-serif text-4xl">Keep the practice going.</h2>
                <p className="mt-4 max-w-2xl text-cream/75">
                  {allVideosDone
                    ? "You finished the Master Class. If you want to stay close to this work, start with Tony, the BeFulfilled Journal, or The Real Stories Behind Success."
                    : "When you finish Day 5, these are good next places to continue with Tony, the BeFulfilled Journal, and The Real Stories Behind Success."}
                </p>
                <div className="mt-6 flex flex-col gap-3 text-sm sm:flex-row sm:flex-wrap">
                  <a href={LINKS.tony} className="rounded-full bg-bronze px-4 py-2 font-semibold text-charcoal">
                    tonygrebmeier.com
                  </a>
                  <a href={LINKS.journal} className="rounded-full border border-white/15 px-4 py-2">
                    BeFulfilled Journal
                  </a>
                  <a href={LINKS.applePodcast} className="rounded-full border border-white/15 px-4 py-2">
                    Apple Podcasts
                  </a>
                  <a href={LINKS.spotifyPodcast} className="rounded-full border border-white/15 px-4 py-2">
                    Spotify
                  </a>
                </div>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </Layout>
  );
}
