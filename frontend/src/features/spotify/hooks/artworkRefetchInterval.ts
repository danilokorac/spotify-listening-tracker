const NORMAL_INTERVAL = 5 * 60_000;
const ARTWORK_INTERVAL = 5_000;
const MAX_ARTWORK_CHECKS = 6;

interface ArtworkQuery {
  state: {
    data?: Array<{ imageUrl: string | null }>;
    dataUpdateCount: number;
  };
}

/** Images are fetched in the background after a sync, so check a few times until they arrive. */
export const artworkRefetchInterval = ({ state }: ArtworkQuery) =>
  state.dataUpdateCount < MAX_ARTWORK_CHECKS &&
  state.data?.some((item) => !item.imageUrl)
    ? ARTWORK_INTERVAL
    : NORMAL_INTERVAL;
