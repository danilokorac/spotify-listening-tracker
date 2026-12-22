import { useState } from "react";
import clsx from "clsx";
import { PiMusicNoteFill, PiUserFill } from "react-icons/pi";
import styles from "./Artwork.module.scss";

interface Props {
  src?: string | null;
  size: number;
  variant: "track" | "artist";
}

/** Decorative image: the name is always printed next to it. */
export const Artwork = ({ src, size, variant }: Props) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const Placeholder = variant === "artist" ? PiUserFill : PiMusicNoteFill;

  return (
    <span
      className={clsx(styles.artwork, variant === "artist" && styles.round)}
      style={{ width: size, height: size }}
    >
      {src && src !== failedSrc ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <Placeholder size={size * 0.42} aria-hidden />
      )}
    </span>
  );
};
