import { useEffect, useRef, useState } from "react";
import { PiDownloadSimpleBold, PiShareFatBold } from "react-icons/pi";
import { useTheme } from "app/providers/themeContext";
import { Button } from "components/Button/Button";
import { formatMinutes } from "utils/formatMinutes";
import type { WrappedResponse } from "../../api/getWrapped";
import { drawWrapped, WRAPPED_HEIGHT, WRAPPED_WIDTH } from "./drawWrapped";
import { formatWrappedPeriod } from "./formatWrappedPeriod";
import styles from "./WrappedCard.module.scss";

const canShareFiles =
  typeof navigator.canShare === "function" &&
  navigator.canShare({
    files: [new File([], "wrapped.png", { type: "image/png" })],
  });

export const WrappedCard = ({ wrapped }: { wrapped: WrappedResponse }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const { theme } = useTheme();
  const title = formatWrappedPeriod(wrapped);

  useEffect(() => {
    if (!canvasRef.current) return;
    const controller = new AbortController();
    void drawWrapped(canvasRef.current, wrapped, theme, controller.signal);
    return () => controller.abort();
  }, [wrapped, theme]);

  const createFile = async () => {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvasRef.current!.toBlob(resolve, "image/png"),
    );
    if (!blob) throw new Error("The picture could not be created");
    return new File([blob], `wrapped-${title.replace(" ", "-")}.png`, {
      type: "image/png",
    });
  };

  const run = async (action: (file: File) => void | Promise<void>) => {
    setHasFailed(false);
    try {
      await action(await createFile());
    } catch (error) {
      const wasCancelled =
        error instanceof DOMException && error.name === "AbortError";
      if (!wasCancelled) setHasFailed(true);
    }
  };

  const download = (file: File) => {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className={styles.card}>
      <canvas
        ref={canvasRef}
        width={WRAPPED_WIDTH}
        height={WRAPPED_HEIGHT}
        className={styles.canvas}
        role="img"
        aria-label={`${title}: ${formatMinutes(wrapped.totalMinutes)} of music, top artist ${wrapped.topArtists[0]?.artistName}, top track ${wrapped.topTracks[0]?.trackName}`}
      />
      <div className={styles.actions}>
        <Button onClick={() => run(download)}>
          <PiDownloadSimpleBold aria-hidden />
          Download
        </Button>
        {canShareFiles && (
          <Button
            onClick={() => run((file) => navigator.share({ files: [file] }))}
          >
            <PiShareFatBold aria-hidden />
            Share
          </Button>
        )}
      </div>
      {hasFailed && (
        <p className={styles.error} role="alert">
          The picture could not be created. Please try again.
        </p>
      )}
    </div>
  );
};
