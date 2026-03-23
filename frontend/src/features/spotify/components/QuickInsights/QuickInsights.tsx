import { Card } from "components/Card/Card";
import type { TopTrackResponse } from "features/spotify/api/getTopTracks";
import type { TopArtistResponse } from "features/spotify/api/getTopArtists";
import type {
  TimelineSummary,
  TimelineGroupBy,
} from "features/spotify/api/getTimeline";
import {
  formatChangePercent,
  formatTooltipLabel,
} from "features/spotify/components/Timeline/timelineFormatters";
import styles from "./QuickInsights.module.scss";

interface Props {
  topTrack?: TopTrackResponse;
  topArtist?: TopArtistResponse;
  timelineSummary?: TimelineSummary;
  timelineGroupBy: TimelineGroupBy;
}

function buildInsightSentence({
  topTrack,
  topArtist,
  bestPeriod,
  changeDirection,
  changeText,
}: {
  topTrack?: TopTrackResponse;
  topArtist?: TopArtistResponse;
  bestPeriod: string | null;
  changeDirection: string | null;
  changeText: string | null;
}): string | null {
  if (changeDirection === "up" && changeText && topTrack) {
    return `You're ${changeText} vs last period — ${topTrack.trackName} is leading the charge.`;
  }
  if (changeDirection === "down" && changeText) {
    return `Listening is ${changeText} vs last period. Time to catch up?`;
  }
  if (bestPeriod && topArtist) {
    return `Your biggest day was ${bestPeriod}, mostly listening to ${topArtist.artistName}.`;
  }
  if (topTrack && topArtist) {
    return `${topArtist.artistName} is your most played artist, with ${topTrack.trackName} as your top track.`;
  }
  return null;
}

export const QuickInsights = ({
  topTrack,
  topArtist,
  timelineSummary,
  timelineGroupBy,
}: Props) => {
  const change = timelineSummary
    ? formatChangePercent(timelineSummary.changePercent)
    : null;

  const bestPeriod = timelineSummary?.bestPeriodLabel
    ? formatTooltipLabel(timelineSummary.bestPeriodLabel, timelineGroupBy)
    : null;

  const insightSentence = buildInsightSentence({
    topTrack,
    topArtist,
    bestPeriod,
    changeDirection: change?.direction ?? null,
    changeText: change && change.direction !== "none" ? change.text : null,
  });

  const items = [
    topTrack && {
      icon: "♫",
      label: "Top track right now",
      value: topTrack.trackName,
      sub: topTrack.artistName,
    },
    topArtist && {
      icon: "★",
      label: "Most played artist",
      value: topArtist.artistName,
      sub: `${topArtist.playCount.toLocaleString()} plays`,
    },
    bestPeriod && {
      icon: "◈",
      label: "Best period",
      value: bestPeriod,
      sub: `${timelineSummary!.bestPeriodMinutes.toLocaleString()} min`,
    },
    change &&
      change.direction !== "none" && {
        icon:
          change.direction === "up"
            ? "↑"
            : change.direction === "down"
              ? "↓"
              : "→",
        label: "Trend vs last period",
        value: change.text,
        sub: undefined,
        accent:
          change.direction === "up"
            ? "up"
            : change.direction === "down"
              ? "down"
              : undefined,
      },
  ].filter(Boolean) as Array<{
    icon: string;
    label: string;
    value: string;
    sub?: string;
    accent?: string;
  }>;

  if (items.length === 0) return null;

  return (
    <Card>
      <div className={styles.row}>
        {items.map((item) => (
          <div key={item.label} className={styles.item}>
            <span className={styles.icon}>{item.icon}</span>
            <div className={styles.text}>
              <span className={styles.label}>{item.label}</span>
              <span
                className={`${styles.value} ${
                  item.accent === "up"
                    ? styles.accentUp
                    : item.accent === "down"
                      ? styles.accentDown
                      : ""
                }`}
              >
                {item.value}
              </span>
              {item.sub && <span className={styles.sub}>{item.sub}</span>}
            </div>
          </div>
        ))}
      </div>
      {insightSentence && <p className={styles.insight}>{insightSentence}</p>}
    </Card>
  );
};
