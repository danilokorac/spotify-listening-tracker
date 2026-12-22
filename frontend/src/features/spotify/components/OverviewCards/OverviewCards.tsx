import clsx from "clsx";
import {
  PiCalendarBold,
  PiClockBold,
  PiPlayBold,
  PiUsersBold,
} from "react-icons/pi";
import { StatGrid, type Stat } from "components/StatGrid/StatGrid";
import { formatMinutes } from "utils/formatMinutes";
import type { OverviewResponse } from "../../api/getOverview";
import type { StatsPeriod } from "../../api/statsPeriod";
import styles from "./OverviewCards.module.scss";

interface Props {
  overview: OverviewResponse;
  period: StatsPeriod;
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
  const stats: Stat[] = [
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

  return <StatGrid stats={stats} />;
};
