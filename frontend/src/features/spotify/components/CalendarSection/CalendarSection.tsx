import dayjs from "dayjs";
import { useEffect, useRef, useState } from "react";
import { Card } from "components/Card/Card";
import { SegmentedControl } from "components/SegmentedControl/SegmentedControl";
import { Skeleton } from "components/Skeleton/Skeleton";
import { formatMinutes } from "utils/formatMinutes";
import type { CalendarDay } from "../../api/getCalendar";
import { useCalendarQuery } from "../../hooks/useCalendarQuery";
import chartStyles from "../ChartSection.module.scss";
import styles from "./CalendarSection.module.scss";

const LEVELS = [1, 2, 3, 4] as const;

/** Square root, so that one marathon day does not make all the others look empty. */
const getLevel = (minutes: number, maxMinutes: number) =>
  maxMinutes === 0
    ? 1
    : Math.max(1, Math.ceil(Math.sqrt(minutes / maxMinutes) * 4));

const formatDays = (count: number) =>
  `${count} ${count === 1 ? "day" : "days"}`;

const describe = (date: dayjs.Dayjs, day?: CalendarDay) => {
  const title = date.format("ddd, MMM D");
  return day
    ? `${title}: ${formatMinutes(day.totalMinutes)}, ${day.totalPlays} ${day.totalPlays === 1 ? "play" : "plays"}`
    : `${title}: no music`;
};

const Grid = ({ year, days }: { year: number; days: CalendarDay[] }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const today = dayjs();
  const first = dayjs(`${year}-01-01`);
  const last = first.endOf("year").isAfter(today) ? today : first.endOf("year");
  const dayCount = last.startOf("day").diff(first, "day") + 1;
  const offset = (first.day() + 6) % 7; // empty cells before January 1, weeks start on Monday

  const byDate = new Map(days.map((day) => [day.date, day]));
  const maxMinutes = Math.max(0, ...days.map((day) => day.totalMinutes));

  // On narrow screens start at the most recent week.
  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }, [year]);

  return (
    <div className={styles.scroll} ref={scrollRef}>
      <div
        className={styles.grid}
        role="img"
        aria-label={`${year}: music on ${formatDays(days.length)}`}
      >
        {Array.from({ length: 12 }, (_, month) => {
          const start = first.month(month);
          return (
            <span
              key={month}
              className={styles.month}
              style={{
                gridColumn:
                  Math.floor((start.diff(first, "day") + offset) / 7) + 1,
              }}
            >
              {start.format("MMM")}
            </span>
          );
        })}
        {Array.from({ length: dayCount }, (_, index) => {
          const date = first.add(index, "day");
          const day = byDate.get(date.format("YYYY-MM-DD"));
          const cell = index + offset;
          return (
            <span
              key={index}
              className={styles.day}
              data-level={day ? getLevel(day.totalMinutes, maxMinutes) : 0}
              title={describe(date, day)}
              style={{
                gridColumn: Math.floor(cell / 7) + 1,
                gridRow: (cell % 7) + 2,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

export const CalendarSection = () => {
  const [year, setYear] = useState<number>();
  const { data } = useCalendarQuery(year);

  if (!data) return <Skeleton height={270} />;

  return (
    <Card>
      <div className={chartStyles.header}>
        <div>
          <h3>Listening calendar</h3>
          <p>
            Music on {formatDays(data.days.length)} in {data.year}
          </p>
        </div>
        {data.availableYears.length > 1 && (
          <SegmentedControl
            label="Year"
            options={data.availableYears.slice(-5).map((option) => ({
              value: String(option),
              label: String(option),
            }))}
            value={String(data.year)}
            onChange={(next) => setYear(Number(next))}
          />
        )}
      </div>

      <Grid year={data.year} days={data.days} />

      <div className={styles.footer}>
        <span>
          Current streak <strong>{formatDays(data.currentStreak)}</strong>
        </span>
        <span>
          Longest streak <strong>{formatDays(data.longestStreak)}</strong>
        </span>
        <span className={styles.legend} aria-hidden>
          Less
          {[0, ...LEVELS].map((level) => (
            <span key={level} className={styles.day} data-level={level} />
          ))}
          More
        </span>
      </div>
    </Card>
  );
};
