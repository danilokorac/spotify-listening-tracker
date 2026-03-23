import { Card } from "components/Card/Card";
import { useTopTracksQuery } from "../../hooks/useTopTracksQuery";
import styles from "./TopTracks.module.scss";

interface Props {
  accountUuid: string;
  limit?: number;
}

export const TopTracks = ({ accountUuid, limit = 5 }: Props) => {
  const { data } = useTopTracksQuery(accountUuid, limit);

  return (
    <Card>
      <h3 className={styles.title}>Top Tracks</h3>
      <ul className={styles.list}>
        {data?.map((track, i) => (
          <li key={track.spotifyTrackId} className={styles.item}>
            <span className={styles.rank}>{i + 1}</span>
            <div className={styles.info}>
              <span className={styles.name}>{track.trackName}</span>
              <span className={styles.artist}>{track.artistName}</span>
            </div>
            <span className={styles.plays}>{track.playCount} plays</span>
          </li>
        ))}
      </ul>
    </Card>
  );
};
