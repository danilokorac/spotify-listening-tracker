import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import clsx from "clsx";
import type { Theme } from "app/providers/themeContext";
import { useTheme } from "app/providers/themeContext";
import { isDemo } from "demo/demoMode";
import type { SpotifyAccountResponse } from "../../api/getSpotifyAccount";
import { signOut } from "../../api/session";
import { useDisconnectSpotifyMutation } from "../../hooks/useDisconnectSpotifyMutation";
import styles from "./AccountMenu.module.scss";

interface Props {
  account: SpotifyAccountResponse;
}

const THEMES: Array<{ value: Theme; label: string; color: string }> = [
  { value: "green", label: "Green", color: "#1db954" },
  { value: "purple", label: "Purple", color: "#8b5cf6" },
];

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

export const AccountMenu = ({ account }: Props) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { theme, setTheme } = useTheme();
  const logOut = useMutation({
    mutationFn: signOut,
    onSuccess: () => window.location.assign(import.meta.env.BASE_URL),
  });
  const disconnect = useDisconnectSpotifyMutation();

  useEffect(() => {
    if (!isOpen) return;

    const close = () => {
      setIsOpen(false);
      setIsConfirming(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close();
      triggerRef.current?.focus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.avatar}
        aria-label="Account and settings"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen(!isOpen);
          setIsConfirming(false);
        }}
      >
        {getInitials(account.displayName)}
      </button>

      {isOpen && (
        <div className={styles.menu}>
          <div className={styles.section}>
            <div className={styles.name}>{account.displayName}</div>
            {account.email && (
              <div className={styles.email}>{account.email}</div>
            )}
          </div>

          <div className={clsx(styles.section, styles.themes)}>
            <span>Theme</span>
            {THEMES.map(({ value, label, color }) => (
              <button
                key={value}
                type="button"
                className={clsx(
                  styles.theme,
                  theme === value && styles.themeActive,
                )}
                style={{ background: color }}
                aria-label={`${label} theme`}
                aria-pressed={theme === value}
                title={label}
                onClick={() => setTheme(value)}
              />
            ))}
          </div>

          {!isDemo && (
            <div className={styles.section}>
              {isConfirming ? (
                <>
                  <p className={styles.confirmText}>
                    Stop tracking? Your history is kept and comes back when you
                    reconnect.
                  </p>
                  <div
                    className={clsx(styles.menuButtons, styles.confirmButtons)}
                  >
                    <button
                      type="button"
                      className={styles.menuButton}
                      onClick={() => setIsConfirming(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className={clsx(styles.menuButton, styles.danger)}
                      disabled={disconnect.isPending}
                      onClick={() => disconnect.mutate()}
                    >
                      {disconnect.isPending ? "Disconnecting..." : "Disconnect"}
                    </button>
                  </div>
                  {disconnect.isError && (
                    <p className={styles.error}>
                      Could not disconnect. Try again.
                    </p>
                  )}
                </>
              ) : (
                <div className={styles.menuButtons}>
                  <button
                    type="button"
                    className={styles.menuButton}
                    disabled={logOut.isPending}
                    onClick={() => logOut.mutate()}
                  >
                    Log out
                  </button>
                  <button
                    type="button"
                    className={clsx(styles.menuButton, styles.danger)}
                    onClick={() => setIsConfirming(true)}
                  >
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
