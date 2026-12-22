import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMinutes } from "utils/formatMinutes";
import styles from "./ListeningBarChart.module.scss";
import { getMinuteTicks } from "./getMinuteTicks";

interface ChartPoint {
  label: string;
  totalMinutes: number;
  totalPlays: number;
  peak: boolean;
}

interface Props {
  data: ChartPoint[];
  height: number;
  formatTick?: (label: string) => string;
  formatTitle?: (label: string) => string;
}

interface BarShapeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  payload?: ChartPoint;
}

const BarShape = ({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  payload,
}: BarShapeProps) => (
  <rect
    x={x}
    y={y}
    width={width}
    height={Math.max(0, height)}
    rx={Math.min(4, width / 2)}
    fill={payload?.peak ? "var(--accent-hover)" : "var(--accent)"}
    fillOpacity={payload?.peak ? 1 : 0.5}
  />
);

const identity = (label: string) => label;

export const ListeningBarChart = ({
  data,
  height,
  formatTick = identity,
  formatTitle = identity,
}: Props) => {
  const ticks = getMinuteTicks(
    Math.max(0, ...data.map((point) => point.totalMinutes)),
  );

  return (
    <div className={styles.chart} style={{ height }}>
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 600, height }}
      >
        <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="label"
            tickFormatter={formatTick}
            tick={{ fill: "var(--text-subtle)", fontSize: 12 }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
            interval="equidistantPreserveStart"
            minTickGap={16}
          />
          <YAxis
            width={52}
            ticks={ticks}
            domain={[0, ticks[ticks.length - 1]]}
            tickFormatter={(minutes: number) =>
              minutes === 0 ? "0" : formatMinutes(minutes)
            }
            tick={{ fill: "var(--text-subtle)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as ChartPoint | undefined;
              if (!active || !point) return null;

              return (
                <div className={styles.tooltip}>
                  <div className={styles.tooltipTitle}>
                    {formatTitle(point.label)}
                    {point.peak && <span className={styles.peak}>Peak</span>}
                  </div>
                  <strong>{formatMinutes(point.totalMinutes)}</strong>
                  <span>{point.totalPlays.toLocaleString()} plays</span>
                </div>
              );
            }}
          />
          <Bar dataKey="totalMinutes" maxBarSize={56} shape={BarShape} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
