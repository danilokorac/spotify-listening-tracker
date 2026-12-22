import dayjs from "dayjs";
import type { CalendarResponse } from "features/spotify/api/getCalendar";
import type {
  ArtistDetailsResponse,
  ListeningTotals,
  TrackDetailsResponse,
} from "features/spotify/api/getDetails";
import type { HourlyResponse } from "features/spotify/api/getListeningByHour";
import type { OverviewResponse } from "features/spotify/api/getOverview";
import type { RecentPlayResponse } from "features/spotify/api/getRecentPlays";
import type {
  TimelineGroupBy,
  TimelineResponse,
} from "features/spotify/api/getTimeline";
import type { TopArtistResponse } from "features/spotify/api/getTopArtists";
import type { TopTrackResponse } from "features/spotify/api/getTopTracks";
import type { WrappedResponse } from "features/spotify/api/getWrapped";
import type { StatsPeriod } from "features/spotify/api/statsPeriod";
import type { DemoPlay } from "./demoData";

// The same rules as in the backend's spotify/stats/service package. Plays are always newest first.

const PERIOD_DAYS: Record<StatsPeriod, number | null> = {
  LAST_7_DAYS: 7,
  LAST_30_DAYS: 30,
  ALL_TIME: null,
};

const DATE = "YYYY-MM-DD";
const DATE_TIME = "YYYY-MM-DDTHH:mm:ss";

const sumMs = (plays: DemoPlay[]) =>
  plays.reduce((sum, play) => sum + play.track.durationMs, 0);
const toMinutes = (ms: number) => Math.floor(ms / 60_000);
const minutesOf = (plays: DemoPlay[]) => toMinutes(sumMs(plays));

const dateOf = (play: DemoPlay) => play.playedAt.slice(0, 10);
const hourOf = (play: DemoPlay) => Number(play.playedAt.slice(11, 13));
const trackIdOf = (play: DemoPlay) => play.track.id;
const artistIdOf = (play: DemoPlay) => play.track.artist.id;

const groupBy = <K>(plays: DemoPlay[], key: (play: DemoPlay) => K) => {
  const groups = new Map<K, DemoPlay[]>();
  for (const play of plays) {
    const group = groups.get(key(play));
    if (group) group.push(play);
    else groups.set(key(play), [play]);
  }
  return groups;
};

const countUnique = (plays: DemoPlay[], key: (play: DemoPlay) => string) =>
  new Set(plays.map(key)).size;

const today = () => dayjs().format(DATE);

const startOfWindow = (days: number) =>
  dayjs()
    .subtract(days - 1, "day")
    .format(DATE);

const inPeriod = (plays: DemoPlay[], period: StatsPeriod) => {
  const days = PERIOD_DAYS[period];
  if (days === null) return plays;
  const start = startOfWindow(days);
  return plays.filter((play) => dateOf(play) >= start);
};

/** First day of the period, but never earlier than the first play. */
const startDate = (period: StatsPeriod, firstPlay: DemoPlay) => {
  const days = PERIOD_DAYS[period];
  const firstDay = dateOf(firstPlay);
  if (days === null) return firstDay;
  const start = startOfWindow(days);
  return firstDay > start ? firstDay : start;
};

/** Both windows end at the same time of day, so an unfinished today does not look like a drop. */
const changePercent = (plays: DemoPlay[], period: StatsPeriod) => {
  const days = PERIOD_DAYS[period];
  const firstPlay = plays.at(-1);
  if (days === null || !firstPlay) return null;

  const from = dayjs()
    .subtract(2 * days - 1, "day")
    .format(DATE);
  const to = dayjs().subtract(days, "day").format(DATE_TIME);
  if (dateOf(firstPlay) > from) return null;

  const previousMs = sumMs(
    plays.filter((play) => dateOf(play) >= from && play.playedAt < to),
  );
  const currentMs = sumMs(inPeriod(plays, period));
  return previousMs > 0 ? ((currentMs - previousMs) * 100) / previousMs : null;
};

export const getOverview = (
  plays: DemoPlay[],
  period: StatsPeriod,
): OverviewResponse => {
  const selected = inPeriod(plays, period);
  const totalMs = sumMs(selected);
  const activeDays = countUnique(selected, dateOf);

  return {
    totalMinutes: toMinutes(totalMs),
    totalPlays: selected.length,
    uniqueArtists: countUnique(selected, artistIdOf),
    uniqueTracks: countUnique(selected, trackIdOf),
    activeDays,
    averageMinutesPerActiveDay: toMinutes(totalMs / Math.max(1, activeDays)),
    changePercent: changePercent(plays, period),
  };
};

const byPlaysThenMinutes = (
  a: { playCount: number; totalMinutes: number },
  b: { playCount: number; totalMinutes: number },
) => b.playCount - a.playCount || b.totalMinutes - a.totalMinutes;

const topTracksOf = (plays: DemoPlay[], limit: number): TopTrackResponse[] =>
  [...groupBy(plays, trackIdOf).values()]
    .map((group) => ({
      spotifyTrackId: group[0].track.id,
      trackName: group[0].track.name,
      artistName: group[0].track.artist.name,
      imageUrl: group[0].track.imageUrl,
      playCount: group.length,
      totalMinutes: minutesOf(group),
    }))
    .sort(
      (a, b) =>
        byPlaysThenMinutes(a, b) || (a.trackName < b.trackName ? -1 : 1),
    )
    .slice(0, limit);

const topArtistsOf = (plays: DemoPlay[], limit: number): TopArtistResponse[] =>
  [...groupBy(plays, artistIdOf).values()]
    .map((group) => ({
      spotifyArtistId: group[0].track.artist.id,
      artistName: group[0].track.artist.name,
      imageUrl: group[0].track.artist.imageUrl,
      playCount: group.length,
      totalMinutes: minutesOf(group),
    }))
    .sort(
      (a, b) =>
        byPlaysThenMinutes(a, b) || (a.artistName < b.artistName ? -1 : 1),
    )
    .slice(0, limit);

export const getTopTracks = (
  plays: DemoPlay[],
  period: StatsPeriod,
  limit: number,
) => topTracksOf(inPeriod(plays, period), limit);

export const getTopArtists = (
  plays: DemoPlay[],
  period: StatsPeriod,
  limit: number,
) => topArtistsOf(inPeriod(plays, period), limit);

export const getRecentPlays = (
  plays: DemoPlay[],
  limit: number,
): RecentPlayResponse[] =>
  plays.slice(0, limit).map(({ track, playedAt }) => ({
    spotifyTrackId: track.id,
    trackName: track.name,
    artistName: track.artist.name,
    imageUrl: track.imageUrl,
    playedAt,
  }));

const startOfGroup = (date: string, grouping: TimelineGroupBy) => {
  if (grouping === "DAY") return date;
  if (grouping === "MONTH") return `${date.slice(0, 7)}-01`;
  const day = dayjs(date);
  return day.subtract((day.day() + 6) % 7, "day").format(DATE);
};

/** ISO week, for example "2026-W12": it belongs to the year of its Thursday. */
const weekLabel = (monday: string) => {
  const thursday = dayjs(monday).add(3, "day");
  const dayOfYear = Math.round(
    thursday.diff(thursday.startOf("year"), "day", true),
  );
  const week = Math.floor(dayOfYear / 7) + 1;
  return `${thursday.year()}-W${String(week).padStart(2, "0")}`;
};

const groupLabel = (date: string, grouping: TimelineGroupBy) => {
  if (grouping === "DAY") return date;
  return grouping === "MONTH" ? date.slice(0, 7) : weekLabel(date);
};

/** The average only counts days, weeks or months with at least one play. */
const timelineOf = (
  plays: DemoPlay[],
  start: string,
  grouping: TimelineGroupBy,
): TimelineResponse => {
  if (plays.length === 0) {
    return {
      points: [],
      summary: {
        totalMinutes: 0,
        averageMinutes: 0,
        bestPeriodLabel: null,
        bestPeriodMinutes: 0,
      },
    };
  }

  const groups = groupBy(plays, (play) => startOfGroup(dateOf(play), grouping));
  const maxMinutes = Math.max(...[...groups.values()].map(minutesOf));

  // Walk the calendar rather than the data, so that silent days show up as zero.
  const points: TimelineResponse["points"] = [];
  const last = today();
  const unit = grouping.toLowerCase() as "day" | "week" | "month";
  for (
    let date = startOfGroup(start, grouping);
    date <= last;
    date = dayjs(date).add(1, unit).format(DATE)
  ) {
    const group = groups.get(date) ?? [];
    const totalMinutes = minutesOf(group);
    points.push({
      label: groupLabel(date, grouping),
      totalMinutes,
      totalPlays: group.length,
      peak: maxMinutes > 0 && totalMinutes === maxMinutes,
    });
  }

  const best = points.find((point) => point.peak);
  return {
    points,
    summary: {
      totalMinutes: minutesOf(plays),
      averageMinutes: toMinutes(sumMs(plays) / groups.size),
      bestPeriodLabel: best?.label ?? null,
      bestPeriodMinutes: best?.totalMinutes ?? 0,
    },
  };
};

export const getTimeline = (
  plays: DemoPlay[],
  period: StatsPeriod,
  grouping: TimelineGroupBy,
) =>
  timelineOf(
    inPeriod(plays, period),
    startDate(period, plays[plays.length - 1]),
    grouping,
  );

export const getListeningByHour = (
  plays: DemoPlay[],
  period: StatsPeriod,
): HourlyResponse => {
  const selected = inPeriod(plays, period);
  const groups = groupBy(selected, hourOf);
  const minutes = Array.from({ length: 24 }, (_, hour) =>
    minutesOf(groups.get(hour) ?? []),
  );
  const peakMinutes = Math.max(...minutes);
  const peakHour = minutes.indexOf(peakMinutes);

  const points = minutes.map((totalMinutes, hour) => ({
    hour,
    label: `${String(hour).padStart(2, "0")}:00`,
    totalMinutes,
    totalPlays: groups.get(hour)?.length ?? 0,
    peak: peakMinutes > 0 && totalMinutes === peakMinutes,
  }));
  const activeHours = minutes.filter((value) => value > 0).length;

  return {
    points,
    summary: {
      totalMinutes: minutesOf(selected),
      averageMinutesPerActiveHour: activeHours
        ? Math.floor(minutesOf(selected) / activeHours)
        : 0,
      peakHour,
      peakHourLabel: points[peakHour].label,
      peakHourMinutes: peakMinutes,
    },
  };
};

const getDetails = (
  plays: DemoPlay[],
  period: StatsPeriod,
  grouping: TimelineGroupBy,
  keyOf: (play: DemoPlay) => string,
  id: string,
) => {
  const allPlays = plays.filter((play) => keyOf(play) === id);
  const newest = allPlays[0];
  const oldest = allPlays.at(-1);
  if (!newest || !oldest) return null;

  const groups = groupBy(inPeriod(plays, period), keyOf);
  const selected = groups.get(id) ?? [];
  const totals: ListeningTotals = {
    totalPlays: selected.length,
    totalMinutes: minutesOf(selected),
    rank: selected.length
      ? 1 +
        [...groups.values()].filter((group) => group.length > selected.length)
          .length
      : null,
    firstPlayedAt: oldest.playedAt,
    lastPlayedAt: newest.playedAt,
  };

  return {
    track: newest.track,
    selected,
    totals,
    timeline: timelineOf(selected, startDate(period, oldest), grouping),
  };
};

/** Null when the artist was never played. */
export const getArtist = (
  plays: DemoPlay[],
  id: string,
  period: StatsPeriod,
  grouping: TimelineGroupBy,
): ArtistDetailsResponse | null => {
  const details = getDetails(plays, period, grouping, artistIdOf, id);
  if (!details) return null;
  const { track, selected, totals, timeline } = details;

  return {
    spotifyArtistId: id,
    artistName: track.artist.name,
    imageUrl: track.artist.imageUrl,
    totals,
    uniqueTracks: countUnique(selected, trackIdOf),
    topTracks: topTracksOf(selected, 10),
    timeline,
  };
};

/** Null when the track was never played. */
export const getTrack = (
  plays: DemoPlay[],
  id: string,
  period: StatsPeriod,
  grouping: TimelineGroupBy,
): TrackDetailsResponse | null => {
  const details = getDetails(plays, period, grouping, trackIdOf, id);
  if (!details) return null;
  const { track, totals, timeline } = details;

  return {
    spotifyTrackId: id,
    trackName: track.name,
    spotifyArtistId: track.artist.id,
    artistName: track.artist.name,
    albumName: track.name,
    imageUrl: track.imageUrl,
    durationMs: track.durationMs,
    totals,
    timeline,
  };
};

const previousDay = (date: string) =>
  dayjs(date).subtract(1, "day").format(DATE);

const longestStreak = (days: Set<string>) => {
  let longest = 0;
  let current = 0;
  for (const day of [...days].sort()) {
    current = days.has(previousDay(day)) ? current + 1 : 1;
    longest = Math.max(longest, current);
  }
  return longest;
};

/** Today does not break the streak until it is over. */
const currentStreak = (days: Set<string>) => {
  let day = days.has(today()) ? today() : previousDay(today());
  let streak = 0;
  while (days.has(day)) {
    streak++;
    day = previousDay(day);
  }
  return streak;
};

const toCalendarDay = ([date, plays]: [string, DemoPlay[]]) => ({
  date,
  totalMinutes: minutesOf(plays),
  totalPlays: plays.length,
});

export const getCalendar = (
  plays: DemoPlay[],
  year = dayjs().year(),
): CalendarResponse => {
  const playsByDay = groupBy(plays.toReversed(), dateOf);
  const days = new Set(playsByDay.keys());
  const firstYear = Number(plays[plays.length - 1].playedAt.slice(0, 4));

  return {
    year,
    availableYears: Array.from(
      { length: dayjs().year() - firstYear + 1 },
      (_, index) => firstYear + index,
    ),
    days: [...playsByDay]
      .filter(([date]) => date.startsWith(`${year}-`))
      .map(toCalendarDay),
    currentStreak: currentStreak(days),
    longestStreak: longestStreak(days),
  };
};

export const getWrappedMonths = (plays: DemoPlay[]) => [
  ...new Set(plays.map((play) => play.playedAt.slice(0, 7))),
];

/** The group with the most listening time; the earliest one when several are equal. */
const largest = <K>(groups: Map<K, DemoPlay[]>) =>
  [...groups].reduce((best, group) =>
    sumMs(group[1]) > sumMs(best[1]) ? group : best,
  );

/** Summary of a month, or of the whole year without one. Null when nothing was played. */
export const getWrapped = (
  plays: DemoPlay[],
  year: number,
  month?: number,
): WrappedResponse | null => {
  const prefix = month
    ? `${year}-${String(month).padStart(2, "0")}-`
    : `${year}-`;
  const selected = plays.filter((play) => play.playedAt.startsWith(prefix));
  const firstPlay = selected.at(-1);
  if (!firstPlay) return null;

  const oldestFirst = selected.toReversed();
  const byDay = groupBy(oldestFirst, dateOf);
  const byHour = new Map(
    [...groupBy(oldestFirst, hourOf)].sort(([a], [b]) => a - b),
  );
  const artists = new Set(selected.map(artistIdOf));
  const earlier = plays.filter((play) => play.playedAt < firstPlay.playedAt);
  const known = new Set(earlier.map(artistIdOf));

  return {
    year,
    month: month ?? null,
    totalMinutes: minutesOf(selected),
    totalPlays: selected.length,
    uniqueTracks: countUnique(selected, trackIdOf),
    uniqueArtists: artists.size,
    newArtists: earlier.length
      ? [...artists].filter((id) => !known.has(id)).length
      : null,
    activeDays: byDay.size,
    longestStreak: longestStreak(new Set(byDay.keys())),
    bestDay: toCalendarDay(largest(byDay)),
    peakHour: largest(byHour)[0],
    topTracks: topTracksOf(selected, 5),
    topArtists: topArtistsOf(selected, 5),
  };
};
