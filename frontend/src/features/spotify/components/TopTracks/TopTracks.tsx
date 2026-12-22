import type { TopTrackResponse } from "../../api/getTopTracks";
import type { StatsPeriod } from "../../api/statsPeriod";
import { trackLink } from "../../links";
import { TopList } from "../TopList/TopList";

interface Props {
  tracks?: TopTrackResponse[];
  period: StatsPeriod;
  showAllHref?: string;
}

export const TopTracks = ({ tracks, period, showAllHref }: Props) => (
  <TopList
    title="Top tracks"
    variant="track"
    showAllHref={showAllHref}
    items={tracks?.map((track) => ({
      key: track.spotifyTrackId,
      name: track.trackName,
      detail: track.artistName,
      imageUrl: track.imageUrl,
      playCount: track.playCount,
      href: trackLink(track.spotifyTrackId, period),
    }))}
  />
);
