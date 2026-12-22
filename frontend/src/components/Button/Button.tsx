import type { ButtonHTMLAttributes } from "react";
import clsx from "clsx";
import styles from "./Button.module.scss";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

export const Button = ({ variant = "primary", ...props }: Props) => (
  <button
    type="button"
    className={clsx(styles.button, variant === "secondary" && styles.secondary)}
    {...props}
  />
);
