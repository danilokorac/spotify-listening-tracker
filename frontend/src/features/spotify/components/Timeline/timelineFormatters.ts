import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import type { TimelineGroupBy } from "features/spotify/api/getTimeline";

dayjs.extend(customParseFormat);

/**
 * Formats the raw API label for XAxis ticks.
 * DAY "2026-03-20"  → "Mar 20"
 * WEEK "2026-W12"   → "W12"
 * MONTH "2026-03"   → "Mar"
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
    // handles both "2026-W12" and "2026-12"
    const match = label.match(/^(\d{4})-W?(\d{1,2})$/);
    return match ? `W${match[2]}` : label;
  }
  if (groupBy === "MONTH") {
    const d = dayjs(label, "YYYY-MM");
    return d.isValid() ? d.format("MMM") : label;
  }
  return label;
}

/**
 * Formats the raw API label for the tooltip header.
 * DAY  "2026-03-20" → "Thu, Mar 20"  (or "Thu, Mar 20 (Today)")
 * WEEK "2026-W12"   → "Week 12, 2026"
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
    const match = label.match(/^(\d{4})-W?(\d{1,2})$/);
    return match ? `Week ${Number(match[2])}, ${match[1]}` : label;
  }
  if (groupBy === "MONTH") {
    const d = dayjs(label, "YYYY-MM");
    return d.isValid() ? d.format("MMMM YYYY") : label;
  }
  return label;
}

export type ChangeDirection = "up" | "down" | "neutral" | "none";

export interface FormattedChange {
  text: string;
  direction: ChangeDirection;
}

/**
 * Formats the changePercent value for the summary row.
 * null        → { text: "No previous data", direction: "none" }
 * 0           → { text: "0%",               direction: "neutral" }
 * positive    → { text: "↑ 12.4%",          direction: "up" }
 * negative    → { text: "↓ 8.1%",           direction: "down" }
 */
export function formatChangePercent(
  changePercent: number | null,
): FormattedChange {
  if (changePercent === null)
    return { text: "No previous data", direction: "none" };
  if (changePercent === 0) return { text: "0%", direction: "neutral" };
  if (changePercent > 0)
    return { text: `↑ ${changePercent.toFixed(1)}%`, direction: "up" };
  return {
    text: `↓ ${Math.abs(changePercent).toFixed(1)}%`,
    direction: "down",
  };
}
