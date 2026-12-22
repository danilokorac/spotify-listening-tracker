import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { AxiosError, AxiosHeaders } from "axios";
import type { SpotifyAccountResponse } from "features/spotify/api/getSpotifyAccount";
import type { TimelineGroupBy } from "features/spotify/api/getTimeline";
import type { StatsPeriod } from "features/spotify/api/statsPeriod";
import type { SyncPlaybackResponse } from "features/spotify/api/syncPlaybacks";
import { createDemoPlays } from "./demoData";
import * as stats from "./demoStats";

interface Params {
  period: StatsPeriod;
  groupBy: TimelineGroupBy;
  limit: number;
  year?: number;
  month?: number;
}

const openedAt = new Date();
const plays = createDemoPlays(openedAt);

const account: SpotifyAccountResponse = {
  uuid: "demo",
  spotifyUserId: "demo",
  displayName: "Demo Listener",
  email: null,
  active: true,
  trackingSince: plays[plays.length - 1].playedAt,
  lastSyncedAt: new Date(openedAt.getTime() - 4 * 60_000).toISOString(),
};

const sync = (): SyncPlaybackResponse => {
  const syncedAt = new Date().toISOString();
  account.lastSyncedAt = syncedAt;
  return { fetchedCount: 0, insertedCount: 0, skippedCount: 0, syncedAt };
};

const STATS = "/api/spotify/stats";

/** Null means that there is no such thing, as a 404 does in the real API. */
const answer = (method: string, path: string, params: Params): unknown => {
  const { period, groupBy, limit, year, month } = params;

  if (path.startsWith(`${STATS}/artists/`)) {
    const id = decodeURIComponent(path.slice(`${STATS}/artists/`.length));
    return stats.getArtist(plays, id, period, groupBy);
  }
  if (path.startsWith(`${STATS}/tracks/`)) {
    const id = decodeURIComponent(path.slice(`${STATS}/tracks/`.length));
    return stats.getTrack(plays, id, period, groupBy);
  }

  switch (`${method.toUpperCase()} ${path}`) {
    case "GET /api/spotify/account":
      return { ...account };
    case "POST /api/spotify/playback/sync":
      return sync();
    case `GET ${STATS}/overview`:
      return stats.getOverview(plays, period);
    case `GET ${STATS}/top-tracks`:
      return stats.getTopTracks(plays, period, limit);
    case `GET ${STATS}/top-artists`:
      return stats.getTopArtists(plays, period, limit);
    case `GET ${STATS}/recent`:
      return stats.getRecentPlays(plays, limit);
    case `GET ${STATS}/timeline`:
      return stats.getTimeline(plays, period, groupBy);
    case `GET ${STATS}/listening-by-hour`:
      return stats.getListeningByHour(plays, period);
    case `GET ${STATS}/calendar`:
      return stats.getCalendar(plays, year);
    case "GET /api/spotify/wrapped/months":
      return stats.getWrappedMonths(plays);
    case "GET /api/spotify/wrapped":
      return year ? stats.getWrapped(plays, year, month) : null;
    default:
      return null;
  }
};

/** Takes the place of the network: answers a request of the app from the made-up history. */
export const handleRequest = async (
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> => {
  const data = answer(
    config.method ?? "get",
    config.url ?? "",
    config.params ?? {},
  );
  const response: AxiosResponse = {
    data,
    status: data === null ? 404 : 200,
    statusText: data === null ? "Not Found" : "OK",
    headers: new AxiosHeaders(),
    config,
  };
  if (data === null) {
    throw new AxiosError(
      "Not found in the demo",
      AxiosError.ERR_BAD_REQUEST,
      config,
      null,
      response,
    );
  }
  return response;
};
