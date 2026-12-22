import type { StatsPeriod } from "./api/statsPeriod";

export const PERIOD_PARAM = "period";

const withPeriod = (path: string, period: StatsPeriod) =>
  period === "ALL_TIME" ? path : `${path}?${PERIOD_PARAM}=${period}`;

export const dashboardLink = (period: StatsPeriod) => withPeriod("/", period);

export const topTracksLink = (period: StatsPeriod) =>
  withPeriod("/top/tracks", period);

export const topArtistsLink = (period: StatsPeriod) =>
  withPeriod("/top/artists", period);

export const trackLink = (id: string, period: StatsPeriod = "ALL_TIME") =>
  withPeriod(`/tracks/${encodeURIComponent(id)}`, period);

export const artistLink = (id: string, period: StatsPeriod = "ALL_TIME") =>
  withPeriod(`/artists/${encodeURIComponent(id)}`, period);
