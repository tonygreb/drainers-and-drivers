export const STORAGE_BUCKET = "drainers-and-drivers";

export const WORKBOOK_OBJECT_KEY = "private/drainersanddrivers.pdf";

export const WORKBOOK_DOWNLOAD_NAME = "drainersanddrivers.pdf";

export const WORKBOOK_TITLE = "Drainers and Drivers Workbook";

export const WORKBOOK_SUBTITLE = "Printable PDF workbook for all 5 days";

export const WORKBOOK_BUTTON = "Download Workbook (PDF)";

export const WORKBOOK_ASSET_PATH = "/api/assets/workbook";

export const CONTACT_EMAIL = "info@tonygrebmeier.com";

export function copyrightNotice(year = new Date().getFullYear()): string {
  return `© ${year} TAEO, LLC. All rights reserved.`;
}

export const EDUCATIONAL_DISCLAIMER =
  "Educational Disclaimer: This course and workbook are provided by TAEO, LLC for educational and personal development purposes only and are not medical, mental health, legal, or financial advice.";

export const AI_DISCLOSURE =
  "AI Disclosure: Portions of this website and its supporting tools were built with AI assistance and reviewed by Tony Grebmeier and TAEO, LLC.";

export type LessonKind = "video" | "pdf";

export type Lesson = {
  id: string;
  title: string;
  kind: LessonKind;
  objectKey: string;
};

export type CourseDay = {
  day: number;
  title: string;
  theme: string;
  summary: string;
  lessons: Lesson[];
};

export const COURSE_DAYS: CourseDay[] = [
  {
    day: 1,
    title: "Day 1: Commitment",
    theme: "Commitment",
    summary:
      "Begin with a clear look at drainers and drivers, then close the day with a short evening message.",
    lessons: [
      {
        id: "day1-workbook",
        title: "Welcome and Course Workbook",
        kind: "pdf",
        objectKey: WORKBOOK_OBJECT_KEY,
      },
      {
        id: "day1-main",
        title: "Day 1: Drainers and Drivers",
        kind: "video",
        objectKey: "private/02-day-1-drainers-and-drivers.mp4",
      },
      {
        id: "day1-evening",
        title: "Day 1: Evening Message",
        kind: "video",
        objectKey: "private/03-day-1-evening-message.mp4",
      },
    ],
  },
  {
    day: 2,
    title: "Day 2: Vulnerability and Belief",
    theme: "Vulnerability and Belief",
    summary:
      "Look at the beliefs that keep old patterns in place, then take the evening message with you.",
    lessons: [
      {
        id: "day2-main",
        title: "Day 2: Belief",
        kind: "video",
        objectKey: "private/01-day-2-belief.mp4",
      },
      {
        id: "day2-evening",
        title: "Day 2: Evening Message",
        kind: "video",
        objectKey: "private/02-day-2-evening-message.mp4",
      },
    ],
  },
  {
    day: 3,
    title: "Day 3: Patterns",
    theme: "Patterns",
    summary:
      "Notice the repeating loops in your days, and name what they cost you.",
    lessons: [
      {
        id: "day3-main",
        title: "Day 3: Patterns",
        kind: "video",
        objectKey: "private/01-day-3-patterns.mp4",
      },
      {
        id: "day3-evening",
        title: "Day 3: Evening Message",
        kind: "video",
        objectKey: "private/02-day-3-evening-message.mp4",
      },
    ],
  },
  {
    day: 4,
    title: "Day 4: Review",
    theme: "Review",
    summary:
      "Step back, review what you have seen so far, and decide what deserves more of your attention.",
    lessons: [
      {
        id: "day4-main",
        title: "Day 4: Review",
        kind: "video",
        objectKey: "private/01-day-4-review.mp4",
      },
      {
        id: "day4-evening",
        title: "Day 4: Evening Message",
        kind: "video",
        objectKey: "private/02-day-4-evening-message.mp4",
      },
    ],
  },
  {
    day: 5,
    title: "Day 5: Awareness",
    theme: "Awareness",
    summary:
      "Bring the week into focus, then watch a special closing message from Tony.",
    lessons: [
      {
        id: "day5-main",
        title: "Day 5: Awareness",
        kind: "video",
        objectKey: "private/01-day-5-awareness.mp4",
      },
      {
        id: "day5-special",
        title: "A Special Message",
        kind: "video",
        objectKey: "private/02-a-special-message.mp4",
      },
    ],
  },
];

export const VIDEO_LESSONS = COURSE_DAYS.flatMap((day) =>
  day.lessons
    .filter((lesson) => lesson.kind === "video")
    .map((lesson) => ({ ...lesson, day: day.day })),
);

export const VIDEO_LESSON_IDS = VIDEO_LESSONS.map((lesson) => lesson.id);

export const ALL_LESSON_IDS = COURSE_DAYS.flatMap((day) =>
  day.lessons.map((lesson) => lesson.id),
);

export function findVideoLesson(lessonId: string) {
  return VIDEO_LESSONS.find((lesson) => lesson.id === lessonId) ?? null;
}

export const DEFAULT_TIMEZONE = "America/Denver";

export function isValidTimeZone(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const tz = value.trim();
  if (!tz || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function safeTimeZone(value: unknown): string {
  return isValidTimeZone(value) ? (value as string).trim() : DEFAULT_TIMEZONE;
}

export type LocalParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
};

export function localParts(date: Date, timeZone: string): LocalParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTimeZone(timeZone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? "0");
  const hour = get("hour");
  return { year: get("year"), month: get("month"), day: get("day"), hour: hour === 24 ? 0 : hour };
}

function localDayIndex(date: Date, timeZone: string): number {
  const parts = localParts(date, timeZone);
  return Math.floor(Date.UTC(parts.year, parts.month - 1, parts.day) / 86_400_000);
}

/**
 * Course day based on calendar days in the student's own time zone.
 * The local calendar day of confirmation is Day 1, the next local day is Day 2, and so on.
 */
export function unlockedDayFromEnrollment(
  enrolledAt: string | Date,
  timeZone: string = DEFAULT_TIMEZONE,
  now = new Date(),
): number {
  const start = new Date(enrolledAt);
  if (Number.isNaN(start.getTime())) return 1;
  const diff = localDayIndex(now, timeZone) - localDayIndex(start, timeZone);
  return Math.min(5, Math.max(1, diff + 1));
}

export function localHourInTimeZone(timeZone: string, now = new Date()): number {
  return localParts(now, timeZone).hour;
}

/** Local calendar date (YYYY-MM-DD) on which a course day opens, for display. */
export function unlockDateForDay(
  enrolledAt: string | Date,
  day: number,
  timeZone: string = DEFAULT_TIMEZONE,
): { year: number; month: number; day: number } | null {
  const start = new Date(enrolledAt);
  if (Number.isNaN(start.getTime())) return null;
  const parts = localParts(start, timeZone);
  const target = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + Math.max(0, day - 1)));
  return { year: target.getUTCFullYear(), month: target.getUTCMonth() + 1, day: target.getUTCDate() };
}
