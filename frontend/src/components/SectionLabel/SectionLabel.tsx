import styles from "./SectionLabel.module.scss";

interface Props {
  children: string;
}

export const SectionLabel = ({ children }: Props) => (
  <h2 className={styles.label}>{children}</h2>
);
