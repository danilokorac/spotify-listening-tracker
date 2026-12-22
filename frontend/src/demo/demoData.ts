import dayjs from "dayjs";
import { demoCover } from "./demoCover";

export interface DemoArtist {
  id: string;
  name: string;
  imageUrl: string;
}

export interface DemoTrack {
  id: string;
  name: string;
  artist: DemoArtist;
  imageUrl: string;
  durationMs: number;
}

export interface DemoPlay {
  track: DemoTrack;
  /** Local time, for example "2026-03-20T18:05:00". */
  playedAt: string;
}

const HISTORY_DAYS = 330;
/** Listened to every day lately, so that the demo always shows a current streak. */
const STREAK_DAYS = 17;
const PAUSE_MS = 2000;

/** Most played first. All of them are made up. */
const CATALOG: Array<{
  artist: string;
  tracks: string[];
  /** How long ago the artist was discovered; without it, before the history starts. */
  discoveredDaysAgo?: number;
}> = [
  {
    artist: "Neon Harbor",
    tracks: ["Midnight Ferry", "Glass Tides", "Low Orbit", "Paper Lanterns"],
  },
  {
    artist: "Mila Voss",
    tracks: ["Slow Burn", "Velvet Static", "Afterimage", "North Window"],
  },
  {
    artist: "The Quiet Engines",
    tracks: ["Rust & Honey", "Long Way Down", "Signal Lost"],
  },
  {
    artist: "Saffron Kid",
    tracks: ["Lemon Trees", "Rooftops", "Sunday Money"],
  },
  { artist: "Ola Marin", tracks: ["Azul", "Marea Alta", "Cielo Roto"] },
  {
    artist: "Juno Park",
    tracks: ["Polaroid", "Runaway Satellite", "Soft Launch"],
    discoveredDaysAgo: 210,
  },
  { artist: "Cedar & Smoke", tracks: ["Campfire Hymn", "Pine", "Old Maps"] },
  { artist: "DJ Halcyon", tracks: ["Pulse 128", "Warehouse Sun", "Reset"] },
  { artist: "Iris Lane", tracks: ["Bluebird", "Fold"] },
  {
    artist: "Kaito Rey",
    tracks: ["Kyoto Rain", "Night Train"],
    discoveredDaysAgo: 120,
  },
  {
    artist: "Paper Tigers",
    tracks: ["Riot in Pastel", "Loud Year"],
    discoveredDaysAgo: 55,
  },
  {
    artist: "Luna Vale",
    tracks: ["Tidal", "Ghost Light"],
    discoveredDaysAgo: 20,
  },
];

/** Chance of a listening session starting at each hour of the day. */
const HOUR_WEIGHTS = [
  3, 1, 0.3, 0.1, 0.1, 0.2, 0.8, 2.5, 4, 3, 2.5, 3, 4, 3.5, 3, 3.5, 4.5, 6, 6.5,
  6, 7, 8, 7, 5,
];

/** Repeatable random numbers (mulberry32), so that a reload shows the same history. */
const createRandom = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Plays of the last months up to now, newest first. */
export const createDemoPlays = (now: Date): DemoPlay[] => {
  const random = createRandom(7);
  const between = (min: number, max: number) =>
    min + Math.floor(random() * (max - min + 1));
  const pickIndex = (weights: number[]) => {
    let rest = random() * weights.reduce((sum, weight) => sum + weight, 0);
    const index = weights.findIndex((weight) => (rest -= weight) < 0);
    return index === -1 ? weights.length - 1 : index;
  };

  const entries = CATALOG.flatMap(
    ({ artist: name, tracks, discoveredDaysAgo = Infinity }, artistIndex) => {
      const artist: DemoArtist = {
        id: `artist-${artistIndex + 1}`,
        name,
        imageUrl: demoCover(100 + artistIndex),
      };
      return tracks.map((trackName, trackIndex) => ({
        artist,
        artistIndex,
        discoveredDaysAgo,
        name: trackName,
        durationMs: between(155, 275) * 1000,
        popularity: 1 / (artistIndex + 1.3) / (trackIndex + 1.2),
      }));
    },
  ).map(({ name, artist, durationMs, ...entry }, index) => ({
    ...entry,
    track: {
      id: `track-${index + 1}`,
      name,
      artist,
      imageUrl: demoCover(index),
      durationMs,
    } satisfies DemoTrack,
  }));

  const plays = new Map<string, DemoPlay>();
  const today = dayjs(now).startOf("day");

  for (let daysAgo = HISTORY_DAYS; daysAgo >= 0; daysAgo--) {
    const day = today.subtract(daysAgo, "day");
    const isWeekend = [0, 5, 6].includes(day.day());
    const isHoliday = daysAgo > 150 && daysAgo < 158;
    const chance =
      daysAgo < STREAK_DAYS ? 1 : isHoliday ? 0 : isWeekend ? 0.92 : 0.8;
    if (random() >= chance) continue;

    // Favourites change every month and a half.
    const season = Math.floor(daysAgo / 45);
    const weights = entries.map((entry) =>
      daysAgo > entry.discoveredDaysAgo
        ? 0
        : entry.popularity *
          ((entry.artistIndex * 37 + season * 13) % 5 === 0 ? 1.9 : 1),
    );

    const sessions = [1, 1, 2, 2, 3][between(0, 4)];
    for (let session = 0; session < sessions; session++) {
      let time = day
        .hour(pickIndex(HOUR_WEIGHTS))
        .minute(between(0, 59))
        .second(between(0, 59));

      const length = between(3, 13);
      for (let i = 0; i < length; i++) {
        const { track } = entries[pickIndex(weights)];
        const playedAt = time.format("YYYY-MM-DDTHH:mm:ss");
        if (time.isBefore(now)) plays.set(playedAt, { track, playedAt });
        time = time.add(track.durationMs + PAUSE_MS, "millisecond");
      }
    }
  }

  return [...plays.values()].sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1));
};
