import { differenceInCalendarDays, format, parseISO } from "date-fns";

/**
 * Formats an ISO date string to "dd MMM yyyy" format.
 */
export const fmtDate = (iso: string) => format(parseISO(iso), "dd MMM yyyy");

/**
 * Formats an ISO date string to "dd MMM" format.
 */
export const fmtShort = (iso: string) => format(parseISO(iso), "dd MMM");

/**
 * Calculates the number of days since the given ISO date.
 */
export const daysSince = (iso: string) =>
  differenceInCalendarDays(new Date(), parseISO(iso));

/**
 * Calculates the number of days until the given ISO date.
 */
export const daysUntil = (iso: string) =>
  differenceInCalendarDays(parseISO(iso), new Date());

export type RowAge = "ok" | "warn" | "danger";

/**
 * Determines the "age" status of a row based on how long it has been waiting.
 * - > 14 days: danger
 * - > 7 days: warn
 * - otherwise: ok
 */
export const rowAge = (waitingSinceIso: string): RowAge => {
  const d = daysSince(waitingSinceIso);
  if (d > 14) return "danger";
  if (d > 7) return "warn";
  return "ok";
};
