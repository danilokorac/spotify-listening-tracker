import { exitDemo, isDemoBuild } from "demo/demoMode";
import styles from "./DemoBanner.module.scss";

const SOURCE_URL = "https://github.com/danilokorac/spotify-listening-tracker";

export const DemoBanner = () => (
  <aside className={styles.banner} aria-label="Demo">
    <span>This is a demo with made-up music.</span>
    {isDemoBuild ? (
      <a href={SOURCE_URL} className={styles.action}>
        See the code on GitHub
      </a>
    ) : (
      <button type="button" className={styles.action} onClick={exitDemo}>
        Exit demo
      </button>
    )}
  </aside>
);
