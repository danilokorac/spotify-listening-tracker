import { Link, Navigate, useParams } from "react-router-dom";
import { isNotFound } from "api/client";
import { BackLink } from "components/BackLink/BackLink";
import { ErrorScreen } from "components/ErrorScreen/ErrorScreen";
import { LoadingScreen } from "components/LoadingScreen/LoadingScreen";
import { Page } from "components/Page/Page";
import { Stack } from "components/Stack/Stack";
import { DetailHero } from "features/spotify/components/DetailHero/DetailHero";
import { DetailStats } from "features/spotify/components/DetailStats/DetailStats";
import { PeriodControl } from "features/spotify/components/PeriodControl/PeriodControl";
import { TimelineCard } from "features/spotify/components/Timeline/TimelineCard";
import { useTrackQuery } from "features/spotify/hooks/useTrackQuery";
import { useStatsPeriod } from "features/spotify/hooks/useStatsPeriod";
import { artistLink, dashboardLink } from "features/spotify/links";

const formatDuration = (ms: number) => {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

export const TrackPage = () => {
  const { id = "" } = useParams();
  const { period, setPeriod, groupBy, setGroupBy } = useStatsPeriod();
  const { data, isError, error, refetch } = useTrackQuery(id, period, groupBy);

  if (isNotFound(error)) return <Navigate to="/" replace />;
  if (isError && !data) return <ErrorScreen onRetry={() => refetch()} />;
  if (!data) return <LoadingScreen />;

  return (
    <Page>
      <BackLink to={dashboardLink(period)} />
      <DetailHero
        variant="track"
        id={data.spotifyTrackId}
        title={data.trackName}
        subtitle={
          <>
            {data.spotifyArtistId ? (
              <Link to={artistLink(data.spotifyArtistId, period)}>
                {data.artistName}
              </Link>
            ) : (
              data.artistName
            )}
            {data.albumName && ` · ${data.albumName}`}
          </>
        }
        imageUrl={data.imageUrl}
      />
      <Stack>
        <PeriodControl value={period} onChange={setPeriod} />
        <DetailStats
          totals={data.totals}
          playsDetail={`${formatDuration(data.durationMs)} long`}
          rankDetail="among your tracks"
        />
        <TimelineCard
          data={data.timeline}
          period={period}
          groupBy={groupBy}
          onGroupByChange={setGroupBy}
        />
      </Stack>
    </Page>
  );
};
