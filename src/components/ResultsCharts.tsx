import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TeaAggregate } from "../lib/aggregate";
import { aggregateByTea, entriesSortedByFriend } from "../lib/aggregate";
import type { TeaEntry } from "../types";

const GREEN = "#2a5230";
const GREEN_MID = "#3d7a45";
const VIOLET = "#6b21a8";
const POT = "#5c4033";

function truncate(s: string, max: number): string {
  const t = s.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

function ChartCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-leaf-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-sm dark:border-leaf-700/40 dark:bg-steam-900/45">
      <h3 className="font-display text-lg font-semibold text-pot-900 dark:text-leaf-50">
        {title}
      </h3>
      {description ? (
        <p className="mt-1 text-sm text-steam-900/55 dark:text-leaf-50/55">
          {description}
        </p>
      ) : null}
      <div className="mt-4">{children}</div>
    </div>
  );
}

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid rgb(197 228 200)",
  boxShadow: "0 4px 12px rgb(28 46 34 / 0.08)",
};

type TeaBarRow = { label: string; fullName: string; score: number };

function buildTeaBarData(aggregated: TeaAggregate[]): TeaBarRow[] {
  return [...aggregated]
    .sort((a, b) => a.finalScore - b.finalScore)
    .map((t) => ({
      label: truncate(t.displayName, 20),
      fullName: t.displayName,
      score: Number(t.finalScore.toFixed(2)),
    }));
}

function buildRadarRows(top: TeaAggregate[]) {
  const dims = [
    { field: "avgAroma" as const, label: "Aroma" },
    { field: "avgTaste" as const, label: "Taste" },
    { field: "avgMouthfeel" as const, label: "Mouthfeel" },
    { field: "avgFinish" as const, label: "Finish" },
    { field: "avgSweetness" as const, label: "Sweet" },
    { field: "avgOverall" as const, label: "Overall" },
  ];
  return dims.map(({ field, label }) => {
    const row: Record<string, string | number> = { dimension: label };
    top.forEach((t, i) => {
      row[`t${i}`] = Number(t[field].toFixed(2));
    });
    return row;
  });
}

interface ResultsChartsProps {
  teas: TeaEntry[];
}

export function ResultsCharts({ teas }: ResultsChartsProps) {
  const isDark = document.documentElement.classList.contains("dark");
  const aggregated = aggregateByTea(teas);
  const byFriend = entriesSortedByFriend(teas);

  if (aggregated.length === 0) {
    return null;
  }

  const teaBarData = buildTeaBarData(aggregated);
  const teaBarHeight = Math.min(520, Math.max(200, 24 + teaBarData.length * 42));

  const topForRadar = aggregated.slice(0, Math.min(3, aggregated.length));
  const radarData = buildRadarRows(topForRadar);
  const radarColors = [GREEN, POT, VIOLET];

  const friendBarData = byFriend.map((f) => ({
    label: truncate(f.friendName, 14),
    fullName: f.friendName,
    count: f.entries.length,
  }));
  const friendBarHeight = Math.min(
    400,
    Math.max(180, 24 + friendBarData.length * 40),
  );

  const chartText = isDark ? "#f4faf4" : "#1c2e22";
  const chartAxis = isDark ? "#c5e4c8" : "#2a5230";
  const chartGrid = isDark ? "rgba(197, 228, 200, 0.18)" : "#e3f2e4";

  return (
    <section
      className="space-y-6"
      aria-labelledby="charts-heading"
    >
      <div>
        <h2
          id="charts-heading"
          className="font-display text-2xl font-semibold text-pot-900 dark:text-leaf-50"
        >
          Charts
        </h2>
        <p className="mt-1 text-sm text-steam-900/55 dark:text-leaf-50/55">
          Quick readouts from your tastings — same numbers as the tables below.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Group score by tea"
          description="Average across friends (higher bar = more loved by the group)."
        >
          <div style={{ width: "100%", height: teaBarHeight }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={teaBarData}
                margin={{ top: 8, right: 16, left: 4, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} horizontal />
                <XAxis
                  type="number"
                  domain={[0, 5]}
                  tick={{ fill: chartText, fontSize: 11 }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={108}
                  tick={{ fill: chartAxis, fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${value} / 5`, "Group score"]}
                  labelFormatter={(_, payload) =>
                    (payload?.[0]?.payload as TeaBarRow)?.fullName ?? ""
                  }
                />
                <Bar
                  dataKey="score"
                  name="Score"
                  fill={GREEN}
                  radius={[0, 6, 6, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Shape of the top teas"
          description={
            topForRadar.length === 1
              ? "All six rating dimensions for the group’s top tea (averages)."
              : `Comparing the top ${topForRadar.length} teas on every dimension (group averages).`
          }
        >
          <div style={{ width: "100%", height: 360 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="52%"
                outerRadius="72%"
                data={radarData}
              >
                <PolarGrid stroke="#c5e4c8" />
                <PolarAngleAxis
                  dataKey="dimension"
                  tick={{ fill: chartAxis, fontSize: 10 }}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend
                  wrapperStyle={{ paddingTop: 8 }}
                  formatter={(value) => (
                    <span className="text-sm text-steam-900 dark:text-leaf-50">
                      {value}
                    </span>
                  )}
                />
                {topForRadar.map((t, i) => (
                  <Radar
                    key={t.key}
                    name={truncate(t.displayName, 18)}
                    dataKey={`t${i}`}
                    stroke={radarColors[i % radarColors.length]}
                    fill={radarColors[i % radarColors.length]}
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      <ChartCard
        title="How many teas each friend rated"
        description="Useful to see who still owes a tasting."
      >
        <div style={{ width: "100%", height: friendBarHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={friendBarData}
              margin={{ top: 8, right: 16, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} horizontal />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fill: chartText, fontSize: 11 }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="label"
                width={96}
                tick={{ fill: chartAxis, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [String(value), "Tastings logged"]}
                labelFormatter={(_, payload) =>
                  (payload?.[0]?.payload as (typeof friendBarData)[0])
                    ?.fullName ?? ""
                }
              />
              <Bar
                dataKey="count"
                name="Tastings"
                fill={GREEN_MID}
                radius={[0, 6, 6, 0]}
                maxBarSize={26}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </section>
  );
}
