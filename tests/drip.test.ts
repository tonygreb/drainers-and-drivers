import { describe, expect, it } from "vitest";
import { unlockedDayFromEnrollment } from "../shared/course.js";
import { nextDueDripSlot, type DripEmailKey } from "../shared/drip.js";

function sentSet(keys: DripEmailKey[]): (key: DripEmailKey) => boolean {
  const sent = new Set(keys);
  return (key) => sent.has(key);
}

describe("drip schedule windows", () => {
  it("treats a Dec 20 enrollment as Day 5 on Dec 29 in America/Denver", () => {
    const dayNum = unlockedDayFromEnrollment(
      "2026-12-20T16:23:00.000Z",
      "America/Denver",
      new Date("2026-12-29T16:23:00.000Z"),
    );
    expect(dayNum).toBe(5);
  });

  it("does not replay unsent Day 2-4 emails for a student already on Day 5", () => {
    const alreadySent = sentSet(["day1_evening", "day5_morning"]);

    expect(nextDueDripSlot(5, 10, alreadySent)).toBeNull();
    expect(nextDueDripSlot(5, 12, alreadySent)).toBeNull();
    expect(nextDueDripSlot(5, 19, alreadySent)).toBeNull();
  });

  it("on Day 5, sends only the current day's morning email and never past-day slots", () => {
    const alreadySent = sentSet(["day1_evening"]);

    expect(nextDueDripSlot(5, 6, alreadySent)).toBeNull();
    expect(nextDueDripSlot(5, 10, alreadySent)?.key).toBe("day5_morning");
  });

  it("sends a Day 3 morning email at 7 AM local and not earlier", () => {
    const alreadySent = sentSet(["day1_evening", "day2_morning", "day2_evening"]);

    expect(nextDueDripSlot(3, 6, alreadySent)).toBeNull();
    expect(nextDueDripSlot(3, 7, alreadySent)?.key).toBe("day3_morning");
  });

  it("sends a Day 3 evening email at 7 PM local and not earlier", () => {
    const alreadySent = sentSet([
      "day1_evening",
      "day2_morning",
      "day2_evening",
      "day3_morning",
    ]);

    expect(nextDueDripSlot(3, 18, alreadySent)).toBeNull();
    expect(nextDueDripSlot(3, 19, alreadySent)?.key).toBe("day3_evening");
  });

  it("still sends a same-day morning email after a missed 7 AM cron run", () => {
    const alreadySent = sentSet(["day1_evening", "day2_morning", "day2_evening"]);

    expect(nextDueDripSlot(3, 10, alreadySent)?.key).toBe("day3_morning");
  });

  it("still sends a same-day evening email after a missed 7 PM cron run", () => {
    const alreadySent = sentSet([
      "day1_evening",
      "day2_morning",
      "day2_evening",
      "day3_morning",
    ]);

    expect(nextDueDripSlot(3, 21, alreadySent)?.key).toBe("day3_evening");
  });
});
