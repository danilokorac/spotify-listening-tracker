import { useTimelineQuery } from "../../hooks/useTimelineQuery";
import { TimelineChart } from "./TimelineChart";
import type { TimelineGroupBy } from "../../api/getTimeline";
import styles from "./TimelineSection.module.scss";
import { Card } from "components/Card/Card";

interface Props {
  accountUuid: string;
  groupBy: TimelineGroupBy;
  onGroupByChange: (g: TimelineGroupBy) => void;
}

export const TimelineSection = ({
  accountUuid,
  groupBy,
  onGroupByChange,
}: Props) => {
  const { data } = useTimelineQuery(accountUuid, groupBy);

  const summary = data?.summary;
  const points = data?.points ?? [];

  return (
    <Card>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h3>Listening Timeline</h3>
          {summary && (
            <span className={styles.summaryInline}>
              {summary.totalMinutes.toLocaleString()} min total
              {" · "}
              avg {Math.round(summary.averageMinutes).toLocaleString()} min /
              period
            </span>
          )}
        </div>

        <div className={styles.buttons}>
          {(["DAY", "WEEK", "MONTH"] as TimelineGroupBy[]).map((g) => (
            <button
              key={g}
              onClick={() => onGroupByChange(g)}
              className={`${styles.button} ${groupBy === g ? styles.active : ""}`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {points.length === 0 ? (
        <div className={styles.empty}>No listening data for this period.</div>
      ) : (
        <TimelineChart data={points} groupBy={groupBy} />
      )}
    </Card>
  );
};
