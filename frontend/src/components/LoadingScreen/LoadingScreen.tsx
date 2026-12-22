import { Page } from "components/Page/Page";
import { Skeleton } from "components/Skeleton/Skeleton";
import { Stack } from "components/Stack/Stack";

export const LoadingScreen = () => (
  <Page>
    <div role="status" aria-label="Loading">
      <Stack>
        <Skeleton height={60} />
        <Skeleton height={138} />
        <Skeleton height={154} />
        <Skeleton height={400} />
      </Stack>
    </div>
  </Page>
);
