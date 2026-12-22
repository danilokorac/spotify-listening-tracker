import { Artwork } from "components/Artwork/Artwork";
import { formatMinutes } from "utils/formatMinutes";
import type { TopArtistResponse } from "../../api/getTopArtists";
import type { TopTrackResponse } from "../../api/getTopTracks";
import styles from "./Highlights.module.scss";

interface Props {
  topTrack: TopTrackResponse;
  topArtist: TopArtistResponse;
}

interface TileProps {
  label: string;
  name: string;
  detail: string;
  imageUrl: string | null;
  variant: "track" | "artist";
}

const Tile = ({ label, name, detail, imageUrl, variant }: TileProps) => (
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
      <span className={styles.name} title={name}>
        {name}
      </span>
      <span className={styles.detail}>{detail}</span>
    </div>
  </div>
);

export const Highlights = ({ topTrack, topArtist }: Props) => (
  <div className={styles.grid}>
    <Tile
      label="Most played track"
      name={topTrack.trackName}
      detail={`${topTrack.artistName} · ${topTrack.playCount.toLocaleString()} plays`}
      imageUrl={topTrack.imageUrl}
      variant="track"
    />
    <Tile
      label="Most played artist"
      name={topArtist.artistName}
      detail={`${topArtist.playCount.toLocaleString()} plays · ${formatMinutes(topArtist.totalMinutes)}`}
      imageUrl={topArtist.imageUrl}
      variant="artist"
    />
  </div>
);
