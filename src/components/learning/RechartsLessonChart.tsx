'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { LessonBlock } from '@/content/lessons';

type ChartBlock = Extract<LessonBlock, { type: 'chart' }>;

const seriesPalette = ['#60a5fa', '#22d3ee', '#34d399', '#fbbf24'];

export default function RechartsLessonChart({ block }: { block: ChartBlock }) {
  const data = block.data as Array<Record<string, string | number>>;
  const axes = (
    <>
      <CartesianGrid stroke="#263447" strokeDasharray="3 3" vertical={false} />
      <XAxis
        dataKey={block.xKey}
        tick={{ fill: '#94a3b8', fontSize: 11 }}
        tickLine={false}
        axisLine={{ stroke: '#475569' }}
        minTickGap={18}
      />
      <YAxis
        tick={{ fill: '#94a3b8', fontSize: 11 }}
        tickLine={false}
        axisLine={false}
        width={48}
        label={block.yLabel ? {
          value: block.yLabel,
          angle: -90,
          position: 'insideLeft',
          fill: '#94a3b8',
          fontSize: 11,
        } : undefined}
      />
      <Tooltip
        cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
        contentStyle={{
          background: '#111b29',
          border: '1px solid rgba(148, 163, 184, 0.28)',
          borderRadius: 10,
          color: '#f8fafc',
          fontSize: 12,
        }}
        labelStyle={{ color: '#f8fafc', fontWeight: 700 }}
      />
      <Legend
        verticalAlign="bottom"
        height={34}
        wrapperStyle={{ color: '#cbd5e1', fontSize: 11 }}
      />
    </>
  );

  return (
    <div
      className="lesson-recharts"
      role="group"
      aria-label={`${block.title}. ${block.description}`}
    >
      <ResponsiveContainer width="100%" height={320} minWidth={0}>
        {block.chartType === 'bar' ? (
          <BarChart data={data} accessibilityLayer margin={{ top: 12, right: 12, bottom: 8, left: 0 }}>
            {axes}
            {block.series.map((series, index) => (
              <Bar
                key={series.dataKey}
                dataKey={series.dataKey}
                name={series.label}
                fill={seriesPalette[index % seriesPalette.length]}
                radius={[5, 5, 0, 0]}
                maxBarSize={48}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        ) : block.chartType === 'area' ? (
          <AreaChart data={data} accessibilityLayer margin={{ top: 12, right: 12, bottom: 8, left: 0 }}>
            {axes}
            {block.series.map((series, index) => (
              <Area
                key={series.dataKey}
                dataKey={series.dataKey}
                name={series.label}
                type="monotone"
                stroke={seriesPalette[index % seriesPalette.length]}
                fill={seriesPalette[index % seriesPalette.length]}
                fillOpacity={0.14}
                strokeWidth={2.5}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        ) : (
          <LineChart data={data} accessibilityLayer margin={{ top: 12, right: 12, bottom: 8, left: 0 }}>
            {axes}
            {block.series.map((series, index) => (
              <Line
                key={series.dataKey}
                dataKey={series.dataKey}
                name={series.label}
                type="monotone"
                stroke={seriesPalette[index % seriesPalette.length]}
                strokeWidth={2.5}
                dot={{ r: 3, strokeWidth: 1 }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
