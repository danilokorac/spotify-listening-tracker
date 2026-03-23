import { useListeningByHourQuery } from "../../hooks/useListeningByHourQuery";
import { HourlyChart } from "./HourlyChart";
import { Card } from "components/Card/Card";
import styles from "./HourlySection.module.scss";

interface Props {
  accountUuid: string;
}

export const HourlySection = ({ accountUuid }: Props) => {
  const { data } = useListeningByHourQuery(accountUuid);

  const summary = data?.summary;
  const points = data?.points ?? [];

  const insightSentence = summary
    ? `Across all tracked days, ${summary.peakHourLabel} is your strongest listening hour.`
    : null;

  return (
    <Card>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <h3>Listening by Hour</h3>
          <span className={styles.summaryInline}>
            Combined across all tracked days
            {summary && (
              <>
                {" · "}
                {summary.totalMinutes.toLocaleString()} min total
              </>
            )}
          </span>
        </div>
      </div>

      {points.length === 0 ? (
        <div className={styles.empty}>No listening data yet.</div>
      ) : (
        <>
          <HourlyChart data={points} />
          {insightSentence && (
            <p className={styles.insight}>{insightSentence}</p>
          )}
        </>
      )}
    </Card>
  );
};
