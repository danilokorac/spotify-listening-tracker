import { Artwork } from "components/Artwork/Artwork";
import { Card } from "components/Card/Card";
import { Skeleton } from "components/Skeleton/Skeleton";
import styles from "./TopList.module.scss";

interface TopListItem {
  key: string;
  name: string;
  detail: string;
  imageUrl: string | null;
  playCount: number;
}

interface Props {
  title: string;
  variant: "track" | "artist";
  items?: TopListItem[];
}

export const TopList = ({ title, variant, items }: Props) => {
  if (!items) return <Skeleton height={400} />;

  const mostPlays = items[0]?.playCount ?? 1;

  return (
    <Card>
      <h3 className={styles.title}>{title}</h3>
      {items.length === 0 ? (
        <p className={styles.empty}>No listening in this period.</p>
      ) : (
        <ol className={styles.list}>
          {items.map((item, i) => (
            <li key={item.key} className={styles.item}>
              <span className={styles.rank}>{i + 1}</span>
              <Artwork src={item.imageUrl} size={48} variant={variant} />
              <div className={styles.info}>
                <span className={styles.name} title={item.name}>
                  {item.name}
                </span>
                <span className={styles.detail}>{item.detail}</span>
                <span className={styles.track} aria-hidden>
                  <span
                    className={styles.bar}
                    style={{ width: `${(item.playCount / mostPlays) * 100}%` }}
                  />
                </span>
              </div>
              <span className={styles.plays}>
                <strong>{item.playCount.toLocaleString()}</strong>{" "}
                {item.playCount === 1 ? "play" : "plays"}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
};
