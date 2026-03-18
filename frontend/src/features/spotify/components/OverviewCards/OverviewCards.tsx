import { Card } from "components/Card/Card";
import {
  PiClockBold,
  PiMusicNotesBold,
  PiCalendarBold,
  PiPlayBold,
} from "react-icons/pi";
import type { IconType } from "react-icons";
import styles from "./OverviewCards.module.scss";

interface Props {
  totalMinutes: number;
  totalHours: number;
  totalDays: number;
  totalPlays: number;
}

interface StatCard {
  label: string;
  value: string | number;
  Icon: IconType;
}

export const OverviewCards = ({
  totalMinutes,
  totalHours,
  totalDays,
  totalPlays,
}: Props) => {
  const cards: StatCard[] = [
    { label: "Minutes", value: totalMinutes, Icon: PiClockBold },
    { label: "Hours", value: totalHours.toFixed(1), Icon: PiMusicNotesBold },
    { label: "Days", value: totalDays.toFixed(2), Icon: PiCalendarBold },
    { label: "Plays", value: totalPlays, Icon: PiPlayBold },
  ];

  return (
    <div className={styles.grid}>
      {cards.map(({ label, value, Icon }) => (
        <Card key={label}>
          <div className={styles.header}>
            <span className={styles.label}>{label}</span>
            <span className={styles.iconWrap}>
              <Icon size={14} />
            </span>
          </div>
          <div className={styles.value}>{value}</div>
        </Card>
      ))}
    </div>
  );
};
