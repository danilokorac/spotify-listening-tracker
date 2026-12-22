import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import { Card } from "components/Card/Card";
import styles from "./StatGrid.module.scss";

export interface Stat {
  label: string;
  value: string;
  detail: ReactNode;
  Icon: IconType;
}

export const StatGrid = ({ stats }: { stats: Stat[] }) => (
  <div className={styles.grid}>
    {stats.map(({ label, value, detail, Icon }) => (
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
