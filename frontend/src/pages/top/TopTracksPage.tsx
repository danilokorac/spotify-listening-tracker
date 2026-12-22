import { BackLink } from "components/BackLink/BackLink";
import { ErrorScreen } from "components/ErrorScreen/ErrorScreen";
import { Page } from "components/Page/Page";
import { Stack } from "components/Stack/Stack";
import { PeriodControl } from "features/spotify/components/PeriodControl/PeriodControl";
import { TopTracks } from "features/spotify/components/TopTracks/TopTracks";
import { useStatsPeriod } from "features/spotify/hooks/useStatsPeriod";
import { useTopTracksQuery } from "features/spotify/hooks/useTopTracksQuery";
import { dashboardLink } from "features/spotify/links";

const LIMIT = 100;

export const TopTracksPage = () => {
  const { period, setPeriod } = useStatsPeriod();
  const { data, isError, refetch } = useTopTracksQuery(period, LIMIT);

  if (isError && !data) return <ErrorScreen onRetry={() => refetch()} />;

  return (
    <Page>
      <BackLink to={dashboardLink(period)} />
      <Stack>
        <PeriodControl value={period} onChange={setPeriod} />
        <TopTracks tracks={data} period={period} heading="h1" />
      </Stack>
    </Page>
  );
};
