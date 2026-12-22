import clsx from "clsx";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  PiCalendarBold,
  PiClockBold,
  PiPlayBold,
  PiUsersBold,
} from "react-icons/pi";
import { Card } from "components/Card/Card";
import { formatMinutes } from "utils/formatMinutes";
import type { OverviewResponse } from "../../api/getOverview";
import type { StatsPeriod } from "../../api/statsPeriod";
import styles from "./OverviewCards.module.scss";

interface Props {
  overview: OverviewResponse;
  period: StatsPeriod;
}

interface StatCard {
  label: string;
  value: string;
  detail: ReactNode;
  Icon: IconType;
}

const Change = ({
  percent,
  period,
}: {
  percent: number;
  period: StatsPeriod;
}) => {
  const rounded = Math.round(percent);

  return (
    <>
      <span
        className={clsx(rounded > 0 && styles.up, rounded < 0 && styles.down)}
      >
        {rounded > 0 ? "↑" : rounded < 0 ? "↓" : ""} {Math.abs(rounded)}%
      </span>{" "}
      vs previous {period === "LAST_7_DAYS" ? 7 : 30} days
    </>
  );
};

export const OverviewCards = ({ overview, period }: Props) => {
  const cards: StatCard[] = [
    {
      label: "Listening time",
      value: formatMinutes(overview.totalMinutes),
      detail:
        overview.changePercent !== null ? (
          <Change percent={overview.changePercent} period={period} />
        ) : (
          `${overview.totalMinutes.toLocaleString()} minutes`
        ),
      Icon: PiClockBold,
    },
    {
      label: "Plays",
      value: overview.totalPlays.toLocaleString(),
      detail: `${overview.uniqueTracks.toLocaleString()} different tracks`,
      Icon: PiPlayBold,
    },
    {
      label: "Artists",
      value: overview.uniqueArtists.toLocaleString(),
      detail: "different artists",
      Icon: PiUsersBold,
    },
    {
      label: "Daily average",
      value: formatMinutes(overview.averageMinutesPerActiveDay),
      detail: `over ${overview.activeDays.toLocaleString()} ${overview.activeDays === 1 ? "day" : "days"} with music`,
      Icon: PiCalendarBold,
    },
  ];

  return (
    <div className={styles.grid}>
      {cards.map(({ label, value, detail, Icon }) => (
        <Card key={label}>
          <div className={styles.header}>
            <span className={styles.label}>{label}</span>
            <span className={styles.icon}>
              <Icon size={16} aria-hidden />
            </span>
          </div>
          <div className={styles.value}>{value}</div>
          <div className={styles.detail}>{detail}</div>
        </Card>
      ))}
    </div>
  );
};
