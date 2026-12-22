import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Link } from "react-router-dom";
import { Artwork } from "components/Artwork/Artwork";
import type { RecentPlayResponse } from "../../api/getRecentPlays";
import { trackLink } from "../../links";
import styles from "./RecentlyPlayed.module.scss";

dayjs.extend(relativeTime);

interface Props {
  plays: RecentPlayResponse[];
}

export const RecentlyPlayed = ({ plays }: Props) => (
  <ul className={styles.strip}>
    {plays.map((play) => (
      <li key={`${play.spotifyTrackId}-${play.playedAt}`}>
        <Link to={trackLink(play.spotifyTrackId)} className={styles.play}>
          <Artwork src={play.imageUrl} size={144} variant="track" />
          <span className={styles.name} title={play.trackName}>
            {play.trackName}
          </span>
          <span className={styles.artist}>{play.artistName}</span>
          <time
            className={styles.time}
            dateTime={play.playedAt}
            title={dayjs(play.playedAt).format("MMM D, YYYY HH:mm")}
          >
            {dayjs(play.playedAt).fromNow()}
          </time>
        </Link>
      </li>
    ))}
  </ul>
);
