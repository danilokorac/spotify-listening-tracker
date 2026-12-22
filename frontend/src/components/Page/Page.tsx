import type { ReactNode } from "react";
import styles from "./Page.module.scss";

export const Page = ({ children }: { children: ReactNode }) => (
  <div className={styles.page}>
    <div className={styles.container}>{children}</div>
  </div>
);
