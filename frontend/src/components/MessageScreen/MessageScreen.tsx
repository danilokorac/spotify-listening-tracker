import type { ReactNode } from "react";
import styles from "./MessageScreen.module.scss";

interface Props {
  icon: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
}

export const MessageScreen = ({ icon, title, message, action }: Props) => (
  <main className={styles.screen}>
    <div className={styles.card}>
      <div className={styles.icon}>{icon}</div>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.message}>{message}</p>
      {action && <div className={styles.action}>{action}</div>}
    </div>
  </main>
);
