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

const seriesPalette = ['#2F62F5', '#0B7F6E', '#8E88F5', '#C9432A'];

export default function RechartsLessonChart({ block }: { block: ChartBlock }) {
  const data = block.data as Array<Record<string, string | number>>;
  const axes = (
    <>
      <CartesianGrid stroke="#D9E1F7" strokeDasharray="3 3" vertical={false} />
      <XAxis
        dataKey={block.xKey}
        tick={{ fill: '#4C5B86', fontSize: 12 }}
        tickLine={false}
        axisLine={{ stroke: '#AEBBE0' }}
        minTickGap={18}
      />
      <YAxis
        tick={{ fill: '#4C5B86', fontSize: 12 }}
        tickLine={false}
        axisLine={false}
        width={48}
        label={
          block.yLabel
            ? {
                value: block.yLabel,
                angle: -90,
                position: 'insideLeft',
                fill: '#4C5B86',
                fontSize: 12,
              }
            : undefined
        }
      />
      <Tooltip
        cursor={{ fill: 'rgba(47, 98, 245, 0.06)' }}
        contentStyle={{
          background: '#fff',
          border: '1px solid #D9E1F7',
          borderRadius: 10,
          color: '#0E1838',
          fontSize: 12,
        }}
        labelStyle={{ color: '#0E1838', fontWeight: 700 }}
      />
      <Legend
        verticalAlign="bottom"
        height={34}
        wrapperStyle={{ color: '#4C5B86', fontSize: 12 }}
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
          <BarChart
            data={data}
            accessibilityLayer
            margin={{ top: 12, right: 12, bottom: 8, left: 0 }}
          >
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
          <AreaChart
            data={data}
            accessibilityLayer
            margin={{ top: 12, right: 12, bottom: 8, left: 0 }}
          >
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
          <LineChart
            data={data}
            accessibilityLayer
            margin={{ top: 12, right: 12, bottom: 8, left: 0 }}
          >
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
