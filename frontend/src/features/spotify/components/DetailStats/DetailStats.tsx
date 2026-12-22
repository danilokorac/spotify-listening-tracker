import dayjs from "dayjs";
import {
  PiCalendarBold,
  PiClockBold,
  PiPlayBold,
  PiTrophyBold,
} from "react-icons/pi";
import { StatGrid } from "components/StatGrid/StatGrid";
import { formatMinutes } from "utils/formatMinutes";
import type { ListeningTotals } from "../../api/getDetails";

interface Props {
  totals: ListeningTotals;
  playsDetail: string;
  rankDetail: string;
}

export const DetailStats = ({ totals, playsDetail, rankDetail }: Props) => (
  <StatGrid
    stats={[
      {
        label: "Listening time",
        value: formatMinutes(totals.totalMinutes),
        detail: `${totals.totalMinutes.toLocaleString()} minutes`,
        Icon: PiClockBold,
      },
      {
        label: "Plays",
        value: totals.totalPlays.toLocaleString(),
        detail: playsDetail,
        Icon: PiPlayBold,
      },
      {
        label: "Rank",
        value: totals.rank ? `#${totals.rank.toLocaleString()}` : "–",
        detail: rankDetail,
        Icon: PiTrophyBold,
      },
      {
        label: "First heard",
        value: dayjs(totals.firstPlayedAt).format("MMM D"),
        detail: `${dayjs(totals.firstPlayedAt).format("YYYY")}, last on ${dayjs(totals.lastPlayedAt).format("MMM D, YYYY")}`,
        Icon: PiCalendarBold,
      },
    ]}
  />
);
