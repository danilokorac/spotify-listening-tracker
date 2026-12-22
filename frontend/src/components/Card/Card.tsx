import type { ReactNode } from "react";
import styles from "./Card.module.scss";

interface IProps {
  children: ReactNode;
}

export const Card = ({ children }: IProps) => {
  return <div className={styles.card}>{children}</div>;
};
