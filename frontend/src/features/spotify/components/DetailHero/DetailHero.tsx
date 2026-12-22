import type { ReactNode } from "react";
import { PiSpotifyLogoFill } from "react-icons/pi";
import { Artwork } from "components/Artwork/Artwork";
import { isDemo } from "demo/demoMode";
import styles from "./DetailHero.module.scss";

interface Props {
  variant: "track" | "artist";
  id: string;
  title: string;
  subtitle: ReactNode;
  imageUrl: string | null;
}

export const DetailHero = ({
  variant,
  id,
  title,
  subtitle,
  imageUrl,
}: Props) => (
  <header className={styles.hero}>
    {imageUrl && (
      <div
        className={styles.backdrop}
        style={{ backgroundImage: `url("${imageUrl}")` }}
      />
    )}
    <Artwork src={imageUrl} size={168} variant={variant} />
    <div className={styles.text}>
      <h1>{title}</h1>
      <p>{subtitle}</p>
      {!isDemo && (
        <a
          href={`https://open.spotify.com/${variant}/${id}`}
          target="_blank"
          rel="noreferrer"
          className={styles.spotify}
        >
          <PiSpotifyLogoFill size={18} aria-hidden />
          Open in Spotify
        </a>
      )}
    </div>
  </header>
);
