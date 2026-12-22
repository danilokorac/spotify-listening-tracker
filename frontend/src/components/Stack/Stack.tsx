import type { ReactNode } from "react";
import styles from "./Stack.module.scss";

export const Stack = ({ children }: { children: ReactNode }) => (
  <div className={styles.stack}>{children}</div>
);
