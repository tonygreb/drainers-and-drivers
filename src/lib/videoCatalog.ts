export type VideoCatalogEntry = {
  id: string;
  day: number;
  label: string;
  title: string;
  duration: string;
};

/** All 10 class videos in viewing order, with measured run times. */
export const VIDEO_CATALOG: VideoCatalogEntry[] = [
  { id: "day1-main", day: 1, label: "Lesson 1", title: "Drainers and Drivers", duration: "1:46" },
  { id: "day1-evening", day: 1, label: "Evening Message", title: "Day 1 Evening Message", duration: "2:01" },
  { id: "day2-main", day: 2, label: "Lesson 2", title: "Vulnerability and Belief", duration: "2:59" },
  { id: "day2-evening", day: 2, label: "Evening Message", title: "Day 2 Evening Message", duration: "2:21" },
  { id: "day3-main", day: 3, label: "Lesson 3", title: "Patterns", duration: "4:07" },
  { id: "day3-evening", day: 3, label: "Evening Message", title: "Day 3 Evening Message", duration: "1:36" },
  { id: "day4-main", day: 4, label: "Lesson 4", title: "Review", duration: "1:26" },
  { id: "day4-evening", day: 4, label: "Evening Message", title: "Day 4 Evening Message", duration: "1:45" },
  { id: "day5-main", day: 5, label: "Lesson 5", title: "Awareness", duration: "2:57" },
  { id: "day5-special", day: 5, label: "Special Message", title: "A Special Message", duration: "3:29" },
];

export function catalogFor(lessonId: string): VideoCatalogEntry | undefined {
  return VIDEO_CATALOG.find((entry) => entry.id === lessonId);
}
