import { Page } from "components/Page/Page";
import { Skeleton } from "components/Skeleton/Skeleton";
import styles from "./LoadingScreen.module.scss";

export const LoadingScreen = () => (
  <Page>
    <div className={styles.stack} role="status" aria-label="Loading">
      <Skeleton height={60} />
      <Skeleton height={138} />
      <Skeleton height={154} />
      <Skeleton height={400} />
    </div>
  </Page>
);
