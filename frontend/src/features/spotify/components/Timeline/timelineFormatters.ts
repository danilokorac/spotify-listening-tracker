import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import type { TimelineGroupBy } from "features/spotify/api/getTimeline";

dayjs.extend(customParseFormat);

/** Monday of an ISO week such as "2026-W12". Week 1 is the one containing January 4. */
function startOfIsoWeek(label: string) {
  const match = label.match(/^(\d{4})-W(\d{2})$/);
  if (!match) return null;

  const january4 = dayjs(`${match[1]}-01-04`, "YYYY-MM-DD");
  const daysSinceMonday = (january4.day() + 6) % 7;
  return january4.add((Number(match[2]) - 1) * 7 - daysSinceMonday, "day");
}

/**
 * Formats the raw API label for XAxis ticks.
 * DAY "2026-03-20"  → "Mar 20"
 * WEEK "2026-W12"   → "Mar 16"
 * MONTH "2026-03"   → "Mar 2026"
 */
export function formatTimelineLabel(
  label: string,
  groupBy: TimelineGroupBy,
): string {
  if (groupBy === "DAY") {
    const d = dayjs(label, "YYYY-MM-DD");
    return d.isValid() ? d.format("MMM D") : label;
  }
  if (groupBy === "WEEK") {
    return startOfIsoWeek(label)?.format("MMM D") ?? label;
  }
  if (groupBy === "MONTH") {
    const d = dayjs(label, "YYYY-MM");
    return d.isValid() ? d.format("MMM YYYY") : label;
  }
  return label;
}

/**
 * Formats the raw API label for the tooltip header.
 * DAY  "2026-03-20" → "Thu, Mar 20"  (or "Thu, Mar 20 (Today)")
 * WEEK "2026-W12"   → "Mar 16 – Mar 22, 2026"
 * MONTH "2026-03"   → "March 2026"
 */
export function formatTooltipLabel(
  label: string,
  groupBy: TimelineGroupBy,
): string {
  if (groupBy === "DAY") {
    const d = dayjs(label, "YYYY-MM-DD");
    if (!d.isValid()) return label;
    const formatted = d.format("ddd, MMM D");
    const isToday = dayjs().format("YYYY-MM-DD") === label;
    return isToday ? `${formatted} (Today)` : formatted;
  }
  if (groupBy === "WEEK") {
    const start = startOfIsoWeek(label);
    return start
      ? `${start.format("MMM D")} – ${start.add(6, "day").format("MMM D, YYYY")}`
      : label;
  }
  if (groupBy === "MONTH") {
    const d = dayjs(label, "YYYY-MM");
    return d.isValid() ? d.format("MMMM YYYY") : label;
  }
  return label;
}
