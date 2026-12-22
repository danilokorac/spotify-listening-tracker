import clsx from "clsx";
import { Link } from "react-router-dom";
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
  href?: string;
}

interface Props {
  title: string;
  heading?: "h1" | "h3";
  variant: "track" | "artist";
  items?: TopListItem[];
  showAllHref?: string;
}

export const TopList = ({
  title,
  heading: Heading = "h3",
  variant,
  items,
  showAllHref,
}: Props) => {
  if (!items) return <Skeleton height={400} />;

  const mostPlays = items[0]?.playCount ?? 1;

  return (
    <Card>
      <div className={styles.header}>
        <Heading>{title}</Heading>
        {showAllHref && items.length > 0 && (
          <Link to={showAllHref} className={styles.showAll}>
            Show all
          </Link>
        )}
      </div>
      {items.length === 0 ? (
        <p className={styles.empty}>No listening in this period.</p>
      ) : (
        <ol className={styles.list}>
          {items.map((item, i) => (
            <li key={item.key} className={styles.item}>
              <span className={styles.rank}>{i + 1}</span>
              <Artwork src={item.imageUrl} size={48} variant={variant} />
              <div className={styles.info}>
                {item.href ? (
                  <Link
                    to={item.href}
                    className={clsx(styles.name, styles.link)}
                    title={item.name}
                  >
                    {item.name}
                  </Link>
                ) : (
                  <span className={styles.name} title={item.name}>
                    {item.name}
                  </span>
                )}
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
