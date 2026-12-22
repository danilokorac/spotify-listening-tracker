import clsx from "clsx";
import { Link } from "react-router-dom";
import { Artwork } from "components/Artwork/Artwork";
import { formatMinutes } from "utils/formatMinutes";
import type { TopArtistResponse } from "../../api/getTopArtists";
import type { TopTrackResponse } from "../../api/getTopTracks";
import type { StatsPeriod } from "../../api/statsPeriod";
import { artistLink, trackLink } from "../../links";
import styles from "./Highlights.module.scss";

interface Props {
  topTrack: TopTrackResponse;
  topArtist: TopArtistResponse;
  period: StatsPeriod;
}

interface TileProps {
  label: string;
  name: string;
  detail: string;
  imageUrl: string | null;
  variant: "track" | "artist";
  href?: string;
}

const Tile = ({ label, name, detail, imageUrl, variant, href }: TileProps) => (
  <div className={styles.tile}>
    {imageUrl && (
      <div
        className={styles.backdrop}
        style={{ backgroundImage: `url("${imageUrl}")` }}
      />
    )}
    <Artwork src={imageUrl} size={112} variant={variant} />
    <div className={styles.text}>
      <span className={styles.label}>{label}</span>
      {href ? (
        <Link to={href} className={clsx(styles.name, styles.link)} title={name}>
          {name}
        </Link>
      ) : (
        <span className={styles.name} title={name}>
          {name}
        </span>
      )}
      <span className={styles.detail}>{detail}</span>
    </div>
  </div>
);

export const Highlights = ({ topTrack, topArtist, period }: Props) => (
  <div className={styles.grid}>
    <Tile
      label="Most played track"
      name={topTrack.trackName}
      detail={`${topTrack.artistName} · ${topTrack.playCount.toLocaleString()} plays`}
      imageUrl={topTrack.imageUrl}
      variant="track"
      href={trackLink(topTrack.spotifyTrackId, period)}
    />
    <Tile
      label="Most played artist"
      name={topArtist.artistName}
      detail={`${topArtist.playCount.toLocaleString()} plays · ${formatMinutes(topArtist.totalMinutes)}`}
      imageUrl={topArtist.imageUrl}
      variant="artist"
      href={
        topArtist.spotifyArtistId
          ? artistLink(topArtist.spotifyArtistId, period)
          : undefined
      }
    />
  </div>
);
