import { parseISO, addDays, isAfter, isBefore, isEqual, format } from "date-fns";
import type { Chore } from "./types";

/**
 * Returns all occurrence dates (YYYY-MM-DD) of a chore within [rangeStart, rangeEnd].
 */
export function getOccurrencesInRange(
  chore: Chore,
  rangeStart: Date,
  rangeEnd: Date
): string[] {
  const results: string[] = [];
  const start = parseISO(chore.startDate);

  if (isAfter(start, rangeEnd)) return results;

  if (chore.recurrence.type === "none") {
    if (
      (isAfter(start, rangeStart) || isEqual(start, rangeStart)) &&
      (isBefore(start, rangeEnd) || isEqual(start, rangeEnd))
    ) {
      results.push(chore.startDate);
    }
    return results;
  }

  // daily recurrence
  const interval = chore.recurrence.interval || 1;
  let current = start;

  // Advance to rangeStart if chore starts before it
  if (isBefore(current, rangeStart)) {
    const diffMs = rangeStart.getTime() - current.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const steps = Math.floor(diffDays / interval);
    current = addDays(current, steps * interval);
    // may be before rangeStart still if diffDays not divisible
    if (isBefore(current, rangeStart)) {
      current = addDays(current, interval);
    }
  }

  while (isBefore(current, rangeEnd) || isEqual(current, rangeEnd)) {
    results.push(format(current, "yyyy-MM-dd"));
    current = addDays(current, interval);
  }

  return results;
}
