import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { PiArrowsClockwiseBold } from "react-icons/pi";
import clsx from "clsx";
import { connectSpotify, isReconnectRequired } from "api/client";
import { Button } from "components/Button/Button";
import type { SpotifyAccountResponse } from "../../api/getSpotifyAccount";
import { useSyncPlaybackMutation } from "../../hooks/useSyncPlaybackMutation";
import { AccountMenu } from "../AccountMenu/AccountMenu";
import styles from "./ProfileHeader.module.scss";

dayjs.extend(relativeTime);

interface Props {
  account: SpotifyAccountResponse;
}

export const ProfileHeader = ({ account }: Props) => {
  const sync = useSyncPlaybackMutation();

  const inserted = sync.data?.insertedCount;
  const needsReconnect = isReconnectRequired(sync.error);
  const status = needsReconnect
    ? "Spotify access expired"
    : sync.isError
      ? "Sync failed. Please try again."
      : inserted
        ? `Added ${inserted} new ${inserted === 1 ? "play" : "plays"}`
        : inserted === 0
          ? "Already up to date"
          : account.lastSyncedAt
            ? `Synced ${dayjs(account.lastSyncedAt).fromNow()}`
            : "Not synced yet";

  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>Your listening</h1>
        {account.trackingSince && (
          <p className={styles.subtitle}>
            Tracking since {dayjs(account.trackingSince).format("MMM D, YYYY")}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <span
          className={clsx(styles.status, sync.isError && styles.error)}
          role="status"
        >
          {status}
        </span>
        {needsReconnect ? (
          <Button onClick={connectSpotify}>Reconnect Spotify</Button>
        ) : (
          <Button onClick={() => sync.mutate()} disabled={sync.isPending}>
            <PiArrowsClockwiseBold
              className={clsx(sync.isPending && styles.spinning)}
              aria-hidden
            />
            {sync.isPending ? "Syncing..." : "Sync now"}
          </Button>
        )}
        <AccountMenu account={account} />
      </div>
    </header>
  );
};
