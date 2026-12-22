import { Card } from "components/Card/Card";
import { Skeleton } from "components/Skeleton/Skeleton";
import type { StatsPeriod } from "../../api/statsPeriod";
import { useListeningByHourQuery } from "../../hooks/useListeningByHourQuery";
import { ListeningBarChart } from "../ListeningBarChart/ListeningBarChart";
import styles from "../ChartSection.module.scss";

interface Props {
  accountUuid: string;
  period: StatsPeriod;
}

export const HourlySection = ({ accountUuid, period }: Props) => {
  const { data } = useListeningByHourQuery(accountUuid, period);

  if (!data) return <Skeleton height={340} />;

  const hasPlays = data.points.some((point) => point.totalPlays > 0);

  return (
    <Card>
      <div className={styles.header}>
        <div>
          <h3>Listening by hour</h3>
          {hasPlays && (
            <p>You listen the most around {data.summary.peakHourLabel}</p>
          )}
        </div>
      </div>

      {hasPlays ? (
        <ListeningBarChart data={data.points} height={240} />
      ) : (
        <div className={styles.empty}>No listening in this period.</div>
      )}
    </Card>
  );
};
