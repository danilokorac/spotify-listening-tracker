import { useState } from "react";
import { useTimelineQuery } from "../../hooks/useTimelineQuery";
import { TimelineChart } from "./TimelineChart";
import type { TimelineGroupBy } from "../../api/getTimeline";
import styles from "./TimelineSection.module.scss";
import { Card } from "components/Card/Card";

interface Props {
  accountUuid: string;
}

export const TimelineSection = ({ accountUuid }: Props) => {
  const [groupBy, setGroupBy] = useState<TimelineGroupBy>("DAY");

  const { data } = useTimelineQuery(accountUuid, groupBy);

  return (
    <Card>
      <div className={styles.header}>
        <h3>Listening Timeline</h3>

        <div className={styles.buttons}>
          {["DAY", "WEEK", "MONTH"].map((g) => (
            <button
              key={g}
              onClick={() => setGroupBy(g as TimelineGroupBy)}
              className={`${styles.button} ${groupBy === g ? styles.active : ""}`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {data && <TimelineChart data={data} />}
    </Card>
  );
};
