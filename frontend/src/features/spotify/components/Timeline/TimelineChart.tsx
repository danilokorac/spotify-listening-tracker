import type {
  TimelineGroupBy,
  TimelinePointResponse,
} from "features/spotify/api/getTimeline";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "app/providers/ThemeProvider";
import type { Theme } from "app/providers/ThemeProvider";
import { formatTimelineLabel, formatTooltipLabel } from "./timelineFormatters";

const ACCENT: Record<Theme, string> = {
  green: "#1db954",
  purple: "#6d28d9",
};

const PEAK_ACCENT: Record<Theme, string> = {
  green: "#1ed760",
  purple: "#8b5cf6",
};

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: TimelinePointResponse }>;
  accent: string;
  groupBy: TimelineGroupBy;
}

const ChartTooltip = ({
  active,
  payload,
  accent,
  groupBy,
}: ChartTooltipProps) => {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  const label = formatTooltipLabel(point.label, groupBy);

  return (
    <div
      style={{
        background: "#111",
        border: "1px solid #2a2a2a",
        borderRadius: "10px",
        padding: "10px 14px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
        minWidth: 160,
      }}
    >
      <div
        style={{
          color: "#555",
          fontSize: 11,
          marginBottom: 8,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        {label}
        {point.peak && (
          <span
            style={{
              fontSize: 9,
              fontWeight: 800,
              color: accent,
              background: `${accent}28`,
              borderRadius: 4,
              padding: "2px 6px",
              letterSpacing: 1,
              textTransform: "uppercase",
            }}
          >
            Peak
          </span>
        )}
      </div>
      <div
        style={{
          color: accent,
          fontWeight: 800,
          fontSize: 16,
          marginBottom: 4,
          letterSpacing: "-0.3px",
        }}
      >
        {point.totalMinutes.toLocaleString()}{" "}
        <span style={{ fontSize: 11, fontWeight: 500, color: "#444" }}>
          min
        </span>
      </div>
      <div style={{ color: "#444", fontSize: 12 }}>
        {point.totalPlays.toLocaleString()} plays
      </div>
    </div>
  );
};

interface ITimelineChartProps {
  data: TimelinePointResponse[];
  groupBy: TimelineGroupBy;
}

export const TimelineChart = ({ data, groupBy }: ITimelineChartProps) => {
  const { theme } = useTheme();
  const accent = ACCENT[theme];
  const peakAccent = PEAK_ACCENT[theme];

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{ top: 4, right: 4, bottom: 0, left: -16 }}
        >
          <CartesianGrid
            stroke="#1c1c1c"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tickFormatter={(val) => formatTimelineLabel(val, groupBy)}
            tick={{ fill: "#444", fontSize: 11 }}
            axisLine={{ stroke: "#1c1c1c" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#444", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(255, 255, 255, 0.04)" }}
            content={(props) => (
              <ChartTooltip
                active={props.active}
                payload={
                  props.payload as unknown as Array<{
                    payload: TimelinePointResponse;
                  }>
                }
                accent={accent}
                groupBy={groupBy}
              />
            )}
          />
          <Bar
            dataKey="totalMinutes"
            shape={(props: {
              x?: number;
              y?: number;
              width?: number;
              height?: number;
              index?: number;
            }) => {
              const idx = props.index ?? 0;
              const entry = data[idx];
              const isPeak = !!entry?.peak;
              const fill = isPeak ? peakAccent : accent;
              return (
                <rect
                  x={props.x as number}
                  y={props.y as number}
                  width={props.width as number}
                  height={Math.max(0, props.height as number)}
                  rx={5}
                  ry={5}
                  fill={fill}
                  fillOpacity={isPeak ? 1 : 0.65}
                  style={{
                    filter: isPeak
                      ? `drop-shadow(0 0 7px ${fill}cc)`
                      : undefined,
                    transition: "fill-opacity 0.2s",
                  }}
                />
              );
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
