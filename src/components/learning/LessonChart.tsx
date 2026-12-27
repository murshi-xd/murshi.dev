'use client';

import dynamic from 'next/dynamic';
import type { LessonBlock } from '@/content/lessons';

type ChartBlock = Extract<LessonBlock, { type: 'chart' }>;

const RechartsLessonChart = dynamic(
  () => import('./RechartsLessonChart'),
  {
    ssr: false,
    loading: () => <p className="lesson-visual-state" role="status">Loading chart…</p>,
  },
);

function formatValue(value: string | number, unit?: string) {
  return typeof value === 'number'
    ? `${new Intl.NumberFormat('en-GB', { maximumFractionDigits: 3 }).format(value)}${unit ? ` ${unit}` : ''}`
    : value;
}

export function LessonChart({ block }: { block: ChartBlock }) {
  return (
    <figure className="lesson-visual lesson-chart">
      <figcaption className="lesson-visual-caption">
        <span className="lesson-visual-kicker">Data visualisation</span>
        <h3>{block.title}</h3>
        <p>{block.description}</p>
      </figcaption>

      <div className="lesson-chart-canvas">
        <RechartsLessonChart block={block} />
      </div>

      <details className="lesson-chart-data">
        <summary>View chart data</summary>
        <div className="lesson-chart-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{block.xLabel || block.xKey}</th>
                {block.series.map((series) => (
                  <th scope="col" key={series.dataKey}>{series.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.data.map((row, index) => (
                <tr key={`${String(row[block.xKey])}-${index}`}>
                  <th scope="row">{String(row[block.xKey])}</th>
                  {block.series.map((series) => (
                    <td key={series.dataKey}>
                      {formatValue(row[series.dataKey] as string | number, series.unit)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
