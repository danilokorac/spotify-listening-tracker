import styles from "./Skeleton.module.scss";

interface Props {
  height: number;
}

export const Skeleton = ({ height }: Props) => (
  <div className={styles.skeleton} style={{ height }} aria-hidden />
);
