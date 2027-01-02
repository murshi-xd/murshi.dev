import { Glass, INK, SOFT } from '@/components/projects/cover-parts';
import type { LessonBlock } from '@/content/lessons';
import { LessonPictureFrame } from './LessonPictureFrame';

type BarsBlock = Extract<LessonBlock, { type: 'bars' }>;

const PANEL = { x: 44, y: 44, w: 872, h: 552 };
const TOP = 170;
const BASE = 500;

/** A fixed bar picture: a few bars, each with its value above it and its name below. */
export function LessonBars({ block }: { block: BarsBlock }) {
  const largest = Math.max(...block.bars.map((bar) => bar.value));
  const slot = (PANEL.w - 72) / block.bars.length;
  const barWidth = Math.min(96, slot * 0.5);

  return (
    <LessonPictureFrame
      title={block.title}
      about={block.about}
      caption={block.caption}
      tone={block.tone}
    >
      <Glass {...PANEL}>
        <text x={PANEL.x + 36} y={PANEL.y + 58} fontSize="22" fill={SOFT}>
          {block.measure}
        </text>
        <path
          d={`M${PANEL.x + 36} ${BASE}H${PANEL.x + PANEL.w - 36}`}
          stroke={INK}
          strokeOpacity=".14"
          strokeWidth="2"
        />
        {block.bars.map((bar, index) => {
          const centre = PANEL.x + 36 + slot * (index + 0.5);
          const height = Math.max(8, ((BASE - TOP) * bar.value) / largest);
          return (
            <g key={bar.label}>
              <rect
                x={centre - barWidth / 2}
                y={BASE - height}
                width={barWidth}
                height={height}
                rx="10"
                fill="currentColor"
              />
              <text
                x={centre}
                y={BASE - height - 14}
                textAnchor="middle"
                fontSize="26"
                fontWeight="600"
                fill={INK}
              >
                {bar.value}
              </text>
              <text x={centre} y={BASE + 40} textAnchor="middle" fontSize="22" fill={SOFT}>
                {bar.label}
              </text>
            </g>
          );
        })}
      </Glass>
    </LessonPictureFrame>
  );
}
