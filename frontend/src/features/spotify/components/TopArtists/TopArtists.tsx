import { Card } from "components/Card/Card";
import { useTopArtistsQuery } from "../../hooks/useTopArtistsQuery";
import styles from "./TopArtists.module.scss";

interface Props {
  accountUuid: string;
  limit?: number;
}

export const TopArtists = ({ accountUuid, limit = 5 }: Props) => {
  const { data } = useTopArtistsQuery(accountUuid, limit);

  return (
    <Card>
      <h3 className={styles.title}>Top Artists</h3>
      <ul className={styles.list}>
        {data?.map((artist, i) => (
          <li key={artist.artistName} className={styles.item}>
            <span className={styles.rank}>{i + 1}</span>
            <span className={styles.name}>{artist.artistName}</span>
            <span className={styles.plays}>{artist.playCount} plays</span>
          </li>
        ))}
      </ul>
    </Card>
  );
};
