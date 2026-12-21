export const STORAGE_BUCKET = "drainers-and-drivers";

export const WORKBOOK_OBJECT_KEY = "private/drainersanddrivers.pdf";

export const WORKBOOK_DOWNLOAD_NAME = "drainersanddrivers.pdf";

export const WORKBOOK_TITLE = "Drainers and Drivers Workbook (2026 Edition)";

export const WORKBOOK_SUBTITLE = "Printable PDF workbook for all 5 days";

export const WORKBOOK_BUTTON = "Download Workbook (PDF)";

export const WORKBOOK_ASSET_PATH = "/api/assets/workbook";

export const CONTACT_EMAIL = "info@tonygrebmeier.com";

export const COPYRIGHT = "© 2026 TAEO, LLC. All rights reserved.";

export const EDUCATIONAL_DISCLAIMER =
  "Educational Disclaimer: This course and workbook are provided by TAEO, LLC for educational and personal development purposes only and are not medical, mental health, legal, or financial advice.";

export const AI_DISCLOSURE =
  "AI Disclosure: Portions of this website and its supporting tools were built with AI assistance and reviewed by Tony Grebmeier and TAEO, LLC.";

export const LINKS = {
  tony: "https://tonygrebmeier.com",
  journal: "https://befulfilledjournal.com",
  applePodcast:
    "https://podcasts.apple.com/us/podcast/the-real-stories-behind-success/id1323200438",
  spotifyPodcast: "https://open.spotify.com/show/3bapOEFE0catGv4z4ESEhd",
} as const;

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
    title: "Day 1: Commitment",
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
        title: "Day 1: Drainers and Drivers",
        kind: "video",
        objectKey: "private/02-day-1-drainers-and-drivers.mp4",
      },
      {
        id: "day1-evening",
        title: "Day 1: Evening Message",
        kind: "video",
        objectKey: "private/03-day-1-evening-message.mp4",
      },
    ],
  },
  {
    day: 2,
    title: "Day 2: Vulnerability",
    theme: "Vulnerability",
    summary:
      "Look at the beliefs that keep old patterns in place, then take the evening message with you.",
    lessons: [
      {
        id: "day2-main",
        title: "Day 2: Belief",
        kind: "video",
        objectKey: "private/01-day-2-belief.mp4",
      },
      {
        id: "day2-evening",
        title: "Day 2: Evening Message",
        kind: "video",
        objectKey: "private/02-day-2-evening-message.mp4",
      },
    ],
  },
  {
    day: 3,
    title: "Day 3: Patterns",
    theme: "Patterns",
    summary:
      "Notice the repeating loops in your days, and name what they cost you.",
    lessons: [
      {
        id: "day3-main",
        title: "Day 3: Patterns",
        kind: "video",
        objectKey: "private/01-day-3-patterns.mp4",
      },
      {
        id: "day3-evening",
        title: "Day 3: Evening Message",
        kind: "video",
        objectKey: "private/02-day-3-evening-message.mp4",
      },
    ],
  },
  {
    day: 4,
    title: "Day 4: Review",
    theme: "Review",
    summary:
      "Step back, review what you have seen so far, and decide what deserves more of your attention.",
    lessons: [
      {
        id: "day4-main",
        title: "Day 4: Review",
        kind: "video",
        objectKey: "private/01-day-4-review.mp4",
      },
      {
        id: "day4-evening",
        title: "Day 4: Evening Message",
        kind: "video",
        objectKey: "private/02-day-4-evening-message.mp4",
      },
    ],
  },
  {
    day: 5,
    title: "Day 5: Awareness",
    theme: "Awareness",
    summary:
      "Bring the week into focus, then watch a special closing message from Tony.",
    lessons: [
      {
        id: "day5-main",
        title: "Day 5: Awareness",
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

export function unlockedDayFromEnrollment(enrolledAt: string | Date, now = new Date()): number {
  const start = new Date(enrolledAt).getTime();
  if (Number.isNaN(start)) return 1;
  const elapsedDays = Math.floor((now.getTime() - start) / 86_400_000);
  return Math.min(5, Math.max(1, elapsedDays + 1));
}

export function unlockAtForDay(enrolledAt: string | Date, day: number): Date {
  const start = new Date(enrolledAt).getTime();
  return new Date(start + Math.max(0, day - 1) * 86_400_000);
}
