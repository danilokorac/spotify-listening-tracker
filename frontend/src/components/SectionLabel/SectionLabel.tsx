import styles from "./SectionLabel.module.scss";

interface Props {
  children: string;
}

export const SectionLabel = ({ children }: Props) => (
  <div className={styles.label}>{children}</div>
);
