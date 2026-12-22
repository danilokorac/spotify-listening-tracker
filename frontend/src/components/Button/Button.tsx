import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.scss";

export const Button = (props: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" className={styles.button} {...props} />
);
