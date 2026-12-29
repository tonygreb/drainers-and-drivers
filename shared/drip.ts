export type DripEmailKey =
  | "day1_evening"
  | "day2_morning"
  | "day2_evening"
  | "day3_morning"
  | "day3_evening"
  | "day4_morning"
  | "day4_evening"
  | "day5_morning";

export type DripSlot = {
  key: DripEmailKey;
  day: number;
  hour: number;
};

/** Morning emails go out from 7:00 AM local, evening emails from 7:00 PM local. */
export const DRIP_SCHEDULE: DripSlot[] = [
  { key: "day1_evening", day: 1, hour: 19 },
  { key: "day2_morning", day: 2, hour: 7 },
  { key: "day2_evening", day: 2, hour: 19 },
  { key: "day3_morning", day: 3, hour: 7 },
  { key: "day3_evening", day: 3, hour: 19 },
  { key: "day4_morning", day: 4, hour: 7 },
  { key: "day4_evening", day: 4, hour: 19 },
  { key: "day5_morning", day: 5, hour: 7 },
];

/**
 * Next drip email for this hourly run.
 *
 * Only the student's current course day is eligible, and only at or after that
 * slot's local hour. Unsent emails from earlier days are left unsent so a
 * returning student does not get a burst of missed messages. A same-day late
 * send is still allowed if a cron run was missed.
 */
export function nextDueDripSlot(
  dayNum: number,
  localHour: number,
  alreadySent: (key: DripEmailKey) => boolean,
): DripSlot | null {
  return (
    DRIP_SCHEDULE.find(
      (slot) =>
        slot.day === dayNum && localHour >= slot.hour && !alreadySent(slot.key),
    ) ?? null
  );
}
