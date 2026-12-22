import { Card } from "components/Card/Card";
import { SegmentedControl } from "components/SegmentedControl/SegmentedControl";
import { Skeleton } from "components/Skeleton/Skeleton";
import { formatMinutes } from "utils/formatMinutes";
import type { TimelineGroupBy } from "../../api/getTimeline";
import { GROUPINGS_BY_PERIOD, type StatsPeriod } from "../../api/statsPeriod";
import { useTimelineQuery } from "../../hooks/useTimelineQuery";
import { ListeningBarChart } from "../ListeningBarChart/ListeningBarChart";
import styles from "../ChartSection.module.scss";
import { formatTimelineLabel, formatTooltipLabel } from "./timelineFormatters";

interface Props {
  accountUuid: string;
  period: StatsPeriod;
  groupBy: TimelineGroupBy;
  onGroupByChange: (g: TimelineGroupBy) => void;
}

const GROUP_OPTIONS: Array<{ value: TimelineGroupBy; label: string }> = [
  { value: "DAY", label: "Day" },
  { value: "WEEK", label: "Week" },
  { value: "MONTH", label: "Month" },
];

/** The label tells how it is grouped, also while the previous grouping is still on screen. */
const groupingOf = (label: string): TimelineGroupBy =>
  label.includes("W") ? "WEEK" : label.length === 7 ? "MONTH" : "DAY";

export const TimelineSection = ({
  accountUuid,
  period,
  groupBy,
  onGroupByChange,
}: Props) => {
  const { data } = useTimelineQuery(accountUuid, period, groupBy);

  if (!data) return <Skeleton height={400} />;

  const options = GROUP_OPTIONS.filter(({ value }) =>
    GROUPINGS_BY_PERIOD[period].includes(value),
  );
  const shownGroupBy = data.points[0]
    ? groupingOf(data.points[0].label)
    : groupBy;

  return (
    <Card>
      <div className={styles.header}>
        <div>
          <h3>Listening timeline</h3>
          <p>
            {formatMinutes(data.summary.averageMinutes)} on average per{" "}
            {shownGroupBy.toLowerCase()}
          </p>
        </div>
        {options.length > 1 && (
          <SegmentedControl
            label="Group timeline by"
            options={options}
            value={groupBy}
            onChange={onGroupByChange}
          />
        )}
      </div>

      {data.points.length === 0 ? (
        <div className={styles.empty}>No listening in this period.</div>
      ) : (
        <ListeningBarChart
          data={data.points}
          height={300}
          formatTick={(label) => formatTimelineLabel(label, shownGroupBy)}
          formatTitle={(label) => formatTooltipLabel(label, shownGroupBy)}
        />
      )}
    </Card>
  );
};
