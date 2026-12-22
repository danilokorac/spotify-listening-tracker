import { useState } from "react";
import dayjs from "dayjs";
import {
  PiCalendarStarBold,
  PiClockBold,
  PiFlameBold,
  PiUsersBold,
} from "react-icons/pi";
import { BackLink } from "components/BackLink/BackLink";
import { Card } from "components/Card/Card";
import { ErrorScreen } from "components/ErrorScreen/ErrorScreen";
import { LoadingScreen } from "components/LoadingScreen/LoadingScreen";
import { Page } from "components/Page/Page";
import { Stack } from "components/Stack/Stack";
import { StatGrid } from "components/StatGrid/StatGrid";
import { TopArtists } from "features/spotify/components/TopArtists/TopArtists";
import { TopTracks } from "features/spotify/components/TopTracks/TopTracks";
import { formatWrappedPeriod } from "features/spotify/components/WrappedCard/formatWrappedPeriod";
import { WrappedCard } from "features/spotify/components/WrappedCard/WrappedCard";
import {
  useWrappedMonthsQuery,
  useWrappedQuery,
} from "features/spotify/hooks/useWrappedQuery";
import { formatMinutes } from "utils/formatMinutes";
import styles from "./WrappedPage.module.scss";

export const WrappedPage = () => {
  const months = useWrappedMonthsQuery();
  const [chosen, setChosen] = useState<string>();
  const period = chosen ?? months.data?.[0];
  const wrapped = useWrappedQuery(period);

  const failed = [months, wrapped].find((query) => query.isError);
  if (failed) return <ErrorScreen onRetry={() => failed.refetch()} />;

  if (months.data?.length === 0) {
    return (
      <Page>
        <BackLink to="/" />
        <Card>
          <p className={styles.empty}>
            Nothing to wrap yet. Listen to some music and sync first.
          </p>
        </Card>
      </Page>
    );
  }

  if (!months.data || !wrapped.data) return <LoadingScreen />;

  const years = [...new Set(months.data.map((month) => month.slice(0, 4)))];
  const data = wrapped.data;

  return (
    <Page>
      <BackLink to="/" />
      <header className={styles.header}>
        <h1>Your Wrapped</h1>
        <label className={styles.picker}>
          <span>Period</span>
          <select
            value={period}
            onChange={(event) => setChosen(event.target.value)}
          >
            {years.map((year) => (
              <optgroup key={year} label={year}>
                <option value={year}>All of {year}</option>
                {months
                  .data!.filter((month) => month.startsWith(year))
                  .map((month) => (
                    <option key={month} value={month}>
                      {dayjs(`${month}-01`).format("MMMM YYYY")}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
      </header>

      <div className={styles.layout}>
        <WrappedCard wrapped={data} />
        <div>
          <Stack>
            <h2 className={styles.period}>{formatWrappedPeriod(data)}</h2>
            <div className={styles.stats}>
              <StatGrid
                stats={[
                  {
                    label: "Best day",
                    value: dayjs(data.bestDay.date).format("MMM D"),
                    detail: `${formatMinutes(data.bestDay.totalMinutes)} of music`,
                    Icon: PiCalendarStarBold,
                  },
                  {
                    label: "Peak hour",
                    value: `${String(data.peakHour).padStart(2, "0")}:00`,
                    detail: "most music at this time",
                    Icon: PiClockBold,
                  },
                  {
                    label: "Longest streak",
                    value: `${data.longestStreak} ${data.longestStreak === 1 ? "day" : "days"}`,
                    detail: `music on ${data.activeDays} ${data.activeDays === 1 ? "day" : "days"} in total`,
                    Icon: PiFlameBold,
                  },
                  {
                    label: "Artists",
                    value: data.uniqueArtists.toLocaleString(),
                    detail:
                      data.newArtists === null
                        ? `${data.uniqueTracks.toLocaleString()} different tracks`
                        : `${data.newArtists.toLocaleString()} heard for the first time`,
                    Icon: PiUsersBold,
                  },
                ]}
              />
            </div>
            <TopTracks tracks={data.topTracks} period="ALL_TIME" />
            <TopArtists artists={data.topArtists} period="ALL_TIME" />
          </Stack>
        </div>
      </div>
    </Page>
  );
};
