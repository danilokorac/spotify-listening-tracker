import styles from "./ProfileHeader.module.scss";
import { useTheme } from "app/providers/ThemeProvider";

interface IProfileHeaderProps {
  displayName: string;
  email?: string | null;
  onSync: () => void;
  isSyncing: boolean;
  onDisconnect?: () => void;
  isDisconnecting?: boolean;
  trackingSince?: string | null;
  lastSyncedAt?: string | null;
  syncMessage?: string | null;
  syncError?: string | null;
}

export const ProfileHeader = ({
  displayName,
  email,
  onSync,
  isSyncing,
  onDisconnect,
  isDisconnecting,
  trackingSince,
  lastSyncedAt,
  syncMessage,
  syncError,
}: IProfileHeaderProps) => {
  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const { theme, setTheme } = useTheme();

  const format = (value?: string | null) =>
    value
      ? new Date(value).toLocaleString(undefined, {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : null;

  return (
    <div className={styles.header}>
      <div className={styles.left}>
        <h1 className={styles.title}>Spotify Dashboard</h1>
        <div className={styles.profile}>
          <div className={styles.avatar}>{initials}</div>
          <div className={styles.info}>
            <span className={styles.name}>{displayName}</span>
            {email && <span className={styles.email}>{email}</span>}
            {trackingSince && (
              <span className={styles.trackingSince}>
                Tracking since {format(trackingSince)}
              </span>
            )}
          </div>
          <span className={styles.badge}>Connected</span>
        </div>
      </div>

      <div className={styles.syncArea}>
        <div className={styles.buttons}>
          <div className={styles.themeSwitch}>
            <button
              className={`${styles.themeDot} ${
                theme === "green" ? styles.themeDotActive : ""
              }`}
              style={{ background: "#1db954" }}
              onClick={() => setTheme("green")}
              title="Spotify Green"
              aria-label="Switch to green theme"
            />
            <button
              className={`${styles.themeDot} ${
                theme === "purple" ? styles.themeDotActive : ""
              }`}
              style={{ background: "#6d28d9" }}
              onClick={() => setTheme("purple")}
              title="Dark Purple"
              aria-label="Switch to purple theme"
            />
          </div>
          <button
            className={styles.syncButton}
            onClick={onSync}
            disabled={isSyncing}
          >
            {isSyncing ? (
              <>
                <span className={styles.spinner} />
                Syncing...
              </>
            ) : (
              "Sync now"
            )}
          </button>

          {onDisconnect && (
            <button
              className={styles.disconnectButton}
              onClick={onDisconnect}
              disabled={isDisconnecting}
            >
              {isDisconnecting ? "Disconnecting..." : "Disconnect"}
            </button>
          )}
        </div>

        {syncError && <span className={styles.syncError}>{syncError}</span>}
        {syncMessage && !syncError && (
          <span className={styles.syncMessage}>{syncMessage}</span>
        )}
        {format(lastSyncedAt) && !syncError && (
          <span className={styles.syncedAt}>
            Last synced: {format(lastSyncedAt)}
          </span>
        )}
      </div>
    </div>
  );
};
