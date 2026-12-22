import dayjs from "dayjs";
import type { Theme } from "app/providers/themeContext";
import { formatMinutes } from "utils/formatMinutes";
import type { WrappedResponse } from "../../api/getWrapped";
import { formatWrappedPeriod } from "./formatWrappedPeriod";

/** The size of an Instagram story. */
export const WRAPPED_WIDTH = 1080;
export const WRAPPED_HEIGHT = 1920;

const MARGIN = 90;
const COLUMN_GAP = 60;
const COLUMN_WIDTH = (WRAPPED_WIDTH - 2 * MARGIN - COLUMN_GAP) / 2;

const COLORS: Record<Theme, { top: string; accent: string }> = {
  green: { top: "#12753a", accent: "#3be477" },
  purple: { top: "#5b21b6", accent: "#c4b5fd" },
};

const loadImage = (url: string) =>
  new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous"; // otherwise the canvas could not be exported
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url;
  });

const font = (weight: number, size: number) =>
  `${weight} ${size}px Inter, sans-serif`;

const fitText = (
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) => {
  if (context.measureText(text).width <= maxWidth) return text;
  const characters = Array.from(text);
  while (
    characters.length > 1 &&
    context.measureText(`${characters.join("")}…`).width > maxWidth
  ) {
    characters.pop();
  }
  return `${characters.join("").trimEnd()}…`;
};

/** Draws the whole picture; does nothing when aborted while the images load. */
export const drawWrapped = async (
  canvas: HTMLCanvasElement,
  wrapped: WrappedResponse,
  theme: Theme,
  signal: AbortSignal,
) => {
  const [artist] = wrapped.topArtists;
  const imageUrl = artist?.imageUrl ?? wrapped.topTracks[0]?.imageUrl;
  const [image] = await Promise.all([
    imageUrl ? loadImage(imageUrl) : null,
    ...[500, 600, 800].map((weight) => document.fonts.load(font(weight, 40))),
  ]);
  const context = canvas.getContext("2d");
  if (signal.aborted || !context) return;

  const { top, accent } = COLORS[theme];
  const text = (
    value: string,
    x: number,
    y: number,
    style: string,
    color = "#fff",
    maxWidth = WRAPPED_WIDTH - x - MARGIN,
  ) => {
    context.font = style;
    context.fillStyle = color;
    context.fillText(fitText(context, value, maxWidth), x, y);
  };

  const background = context.createLinearGradient(0, 0, 500, WRAPPED_HEIGHT);
  background.addColorStop(0, top);
  background.addColorStop(0.55, "#0d0d12");
  background.addColorStop(1, "#050505");
  context.fillStyle = background;
  context.fillRect(0, 0, WRAPPED_WIDTH, WRAPPED_HEIGHT);

  text(formatWrappedPeriod(wrapped), MARGIN, 190, font(600, 44), accent);
  text(formatMinutes(wrapped.totalMinutes), MARGIN, 335, font(800, 150));
  text(
    `of music in ${wrapped.totalPlays.toLocaleString()} plays`,
    MARGIN,
    405,
    font(500, 42),
    "#d4d4d4",
  );

  const imageSize = 420;
  const imageTop = 490;
  context.save();
  context.beginPath();
  context.roundRect(MARGIN, imageTop, imageSize, imageSize, 32);
  context.clip();
  if (image) {
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    context.drawImage(
      image,
      (image.naturalWidth - side) / 2,
      (image.naturalHeight - side) / 2,
      side,
      side,
      MARGIN,
      imageTop,
      imageSize,
      imageSize,
    );
  } else {
    context.fillStyle = top;
    context.fillRect(MARGIN, imageTop, imageSize, imageSize);
  }
  context.restore();

  if (artist) {
    const x = MARGIN + imageSize + 50;
    text("Top artist", x, 640, font(600, 36), accent);
    text(artist.artistName, x, 715, font(800, 62));
    text(
      `${artist.playCount.toLocaleString()} plays`,
      x,
      775,
      font(500, 38),
      "#d4d4d4",
    );
  }

  const drawList = (title: string, names: string[], x: number) => {
    text(title, x, 1030, font(600, 36), accent);
    names.forEach((name, index) => {
      const y = 1100 + index * 66;
      text(String(index + 1), x, y, font(800, 38), "#9a9a9a");
      text(name, x + 46, y, font(600, 38), "#fff", COLUMN_WIDTH - 46);
    });
  };
  const secondColumn = MARGIN + COLUMN_WIDTH + COLUMN_GAP;
  drawList(
    "Top tracks",
    wrapped.topTracks.map((track) => track.trackName),
    MARGIN,
  );
  drawList(
    "Top artists",
    wrapped.topArtists.map((item) => item.artistName),
    secondColumn,
  );

  const facts = [
    ["Best day", dayjs(wrapped.bestDay.date).format("MMM D")],
    ["Peak hour", `${String(wrapped.peakHour).padStart(2, "0")}:00`],
    [
      "Longest streak",
      `${wrapped.longestStreak} ${wrapped.longestStreak === 1 ? "day" : "days"}`,
    ],
    wrapped.newArtists
      ? ["New artists", wrapped.newArtists.toLocaleString()]
      : ["Artists", wrapped.uniqueArtists.toLocaleString()],
  ];
  facts.forEach(([label, value], index) => {
    const x = index % 2 === 0 ? MARGIN : secondColumn;
    const y = 1530 + Math.floor(index / 2) * 150;
    text(label, x, y, font(600, 34), accent, COLUMN_WIDTH);
    text(value, x, y + 62, font(800, 56), "#fff", COLUMN_WIDTH);
  });
};
