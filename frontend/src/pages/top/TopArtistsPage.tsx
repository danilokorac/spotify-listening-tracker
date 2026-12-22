import { BackLink } from "components/BackLink/BackLink";
import { ErrorScreen } from "components/ErrorScreen/ErrorScreen";
import { Page } from "components/Page/Page";
import { Stack } from "components/Stack/Stack";
import { PeriodControl } from "features/spotify/components/PeriodControl/PeriodControl";
import { TopArtists } from "features/spotify/components/TopArtists/TopArtists";
import { useStatsPeriod } from "features/spotify/hooks/useStatsPeriod";
import { useTopArtistsQuery } from "features/spotify/hooks/useTopArtistsQuery";
import { dashboardLink } from "features/spotify/links";

const LIMIT = 100;

export const TopArtistsPage = () => {
  const { period, setPeriod } = useStatsPeriod();
  const { data, isError, refetch } = useTopArtistsQuery(period, LIMIT);

  if (isError && !data) return <ErrorScreen onRetry={() => refetch()} />;

  return (
    <Page>
      <BackLink to={dashboardLink(period)} />
      <Stack>
        <PeriodControl value={period} onChange={setPeriod} />
        <TopArtists artists={data} period={period} heading="h1" />
      </Stack>
    </Page>
  );
};
