import { formatMinutes } from "utils/formatMinutes";
import type { TopArtistResponse } from "../../api/getTopArtists";
import { TopList } from "../TopList/TopList";

interface Props {
  artists?: TopArtistResponse[];
}

export const TopArtists = ({ artists }: Props) => (
  <TopList
    title="Top artists"
    variant="artist"
    items={artists?.map((artist) => ({
      key: artist.artistName,
      name: artist.artistName,
      detail: formatMinutes(artist.totalMinutes),
      imageUrl: artist.imageUrl,
      playCount: artist.playCount,
    }))}
  />
);
