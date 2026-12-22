import { formatMinutes } from "utils/formatMinutes";
import type { TopArtistResponse } from "../../api/getTopArtists";
import type { StatsPeriod } from "../../api/statsPeriod";
import { artistLink } from "../../links";
import { TopList } from "../TopList/TopList";

interface Props {
  artists?: TopArtistResponse[];
  period: StatsPeriod;
  showAllHref?: string;
  heading?: "h1" | "h3";
}

export const TopArtists = ({
  artists,
  period,
  showAllHref,
  heading,
}: Props) => (
  <TopList
    title="Top artists"
    variant="artist"
    showAllHref={showAllHref}
    heading={heading}
    items={artists?.map((artist) => ({
      key: artist.artistName,
      name: artist.artistName,
      detail: formatMinutes(artist.totalMinutes),
      imageUrl: artist.imageUrl,
      playCount: artist.playCount,
      href: artist.spotifyArtistId
        ? artistLink(artist.spotifyArtistId, period)
        : undefined,
    }))}
  />
);
