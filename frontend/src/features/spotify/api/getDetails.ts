import { api } from "api/client";
import type { TimelineGroupBy, TimelineResponse } from "./getTimeline";
import type { TopTrackResponse } from "./getTopTracks";
import type { StatsPeriod } from "./statsPeriod";

export interface ListeningTotals {
  totalPlays: number;
  totalMinutes: number;
  rank: number | null;
  firstPlayedAt: string;
  lastPlayedAt: string;
}

export interface ArtistDetailsResponse {
  spotifyArtistId: string;
  artistName: string;
  imageUrl: string | null;
  totals: ListeningTotals;
  uniqueTracks: number;
  topTracks: TopTrackResponse[];
  timeline: TimelineResponse;
}

export interface TrackDetailsResponse {
  spotifyTrackId: string;
  trackName: string;
  spotifyArtistId: string | null;
  artistName: string;
  albumName: string | null;
  imageUrl: string | null;
  durationMs: number;
  totals: ListeningTotals;
  timeline: TimelineResponse;
}

const getDetails = async <T>(
  kind: "artists" | "tracks",
  id: string,
  period: StatsPeriod,
  groupBy: TimelineGroupBy,
) => {
  const res = await api.get<T>(
    `/api/spotify/stats/${kind}/${encodeURIComponent(id)}`,
    { params: { period, groupBy } },
  );
  return res.data;
};

export const getArtist = (
  id: string,
  period: StatsPeriod,
  groupBy: TimelineGroupBy,
) => getDetails<ArtistDetailsResponse>("artists", id, period, groupBy);

export const getTrack = (
  id: string,
  period: StatsPeriod,
  groupBy: TimelineGroupBy,
) => getDetails<TrackDetailsResponse>("tracks", id, period, groupBy);
