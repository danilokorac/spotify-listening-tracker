import type { TopTrackResponse } from "../../api/getTopTracks";
import { TopList } from "../TopList/TopList";

interface Props {
  tracks?: TopTrackResponse[];
}

export const TopTracks = ({ tracks }: Props) => (
  <TopList
    title="Top tracks"
    variant="track"
    items={tracks?.map((track) => ({
      key: track.spotifyTrackId,
      name: track.trackName,
      detail: track.artistName,
      imageUrl: track.imageUrl,
      playCount: track.playCount,
    }))}
  />
);
