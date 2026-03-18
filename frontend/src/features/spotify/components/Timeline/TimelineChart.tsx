import { TimelinePointResponse } from "features/spotify/api/getTimeline";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ITimelineChartProps {
  data: TimelinePointResponse[];
}

export const TimelineChart = ({ data }: ITimelineChartProps) => {
  return (
    <div style={{ width: "100%", height: 320 }}>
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
            contentStyle={{
              background: "#111",
              border: "1px solid #2a2a2a",
              borderRadius: "10px",
              padding: "8px 14px",
              boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
            }}
            labelStyle={{ color: "#666", fontSize: 11, marginBottom: 4 }}
            itemStyle={{ color: "#1db954", fontWeight: 700, fontSize: 13 }}
            formatter={(value) => [`${value} min`, ""]}
          />
          <Bar dataKey="totalMinutes" fill="#1db954" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
