import { Glass, INK, SOFT, Wire } from '@/components/projects/cover-parts';
import type { LessonBlock } from '@/content/lessons';
import { LessonPictureFrame, PICTURE } from './LessonPictureFrame';

type SceneBlock = Extract<LessonBlock, { type: 'scene' }>;

/** The drawing's own size. It is scaled as a whole, so it looks the same on every screen. */
const HEIGHT = PICTURE.height;
const SCREEN = { x: 44, y: 44, w: 452, h: 552 };
const CARDS = { x: 596, w: 320, gap: 24 };

/** Room a line of text takes at a given size: near enough to size a bubble around it. */
const widthOf = (text: string, size: number) => text.length * size * 0.53;

function Row({ row, centre }: { row: SceneBlock['screen']['rows'][number]; centre: number }) {
  const left = SCREEN.x + 24;
  const right = SCREEN.x + SCREEN.w - 24;

  if (row.kind === 'status') {
    return (
      <g>
        {[0, 1, 2].map((dot) => (
          <circle key={dot} cx={left + 8 + dot * 18} cy={centre} r="5" fill={SOFT} opacity=".55" />
        ))}
        <text x={left + 64} y={centre + 8} fontSize="22" fill={SOFT}>
          {row.text}
        </text>
      </g>
    );
  }

  if (row.kind === 'note') {
    return (
      <g>
        <path
          d={`M${left} ${centre - 36}H${right}`}
          stroke={INK}
          strokeOpacity=".1"
          strokeWidth="2"
        />
        <text x={left} y={centre + 8} fontSize="22" fill={SOFT}>
          {row.text}
        </text>
      </g>
    );
  }

  const mine = row.kind === 'you';
  const width = Math.min(right - left, widthOf(row.text, 24) + 44);
  const x = mine ? right - width : left;
  return (
    <g>
      <rect
        x={x}
        y={centre - 30}
        width={width}
        height="60"
        rx="20"
        fill={mine ? 'currentColor' : '#E9EEFF'}
      />
      <text x={x + 22} y={centre + 8} fontSize="24" fontWeight="500" fill={mine ? '#fff' : INK}>
        {row.text}
      </text>
    </g>
  );
}

/**
 * A picture of one moment: a screen on the left showing what happens, and on the right the
 * name of each part, joined to the line it belongs to. It is one fixed drawing, so a phone
 * shows the same picture as a desktop, only smaller.
 */
export function LessonScene({ block }: { block: SceneBlock }) {
  const { rows } = block.screen;
  const count = rows.length;

  const rowsTop = SCREEN.y + 106;
  const rowStep = (SCREEN.y + SCREEN.h - 16 - rowsTop) / count;
  const rowCentre = (index: number) => rowsTop + rowStep * (index + 0.5);

  const cardHeight = Math.min(116, (SCREEN.h - CARDS.gap * (count - 1)) / count);
  const cardsTop = (HEIGHT - (cardHeight * count + CARDS.gap * (count - 1))) / 2;
  const cardTop = (index: number) => cardsTop + index * (cardHeight + CARDS.gap);

  return (
    <LessonPictureFrame
      title={block.title}
      about={block.about}
      caption={block.caption}
      tone={block.tone}
    >
      <Glass {...SCREEN}>
        <text
          x={SCREEN.x + 24}
          y={SCREEN.y + 56}
          fontSize="27"
          fontWeight="600"
          letterSpacing="-0.5"
          fill={INK}
        >
          {block.screen.title}
        </text>
        <path
          d={`M${SCREEN.x + 24} ${SCREEN.y + 82}H${SCREEN.x + SCREEN.w - 24}`}
          stroke={INK}
          strokeOpacity=".1"
          strokeWidth="2"
        />
        {rows.map((row, index) => (
          <Row key={row.text} row={row} centre={rowCentre(index)} />
        ))}
      </Glass>

      {block.points.map((point, index) => (
        <Glass key={point.label} x={CARDS.x} y={cardTop(index)} w={CARDS.w} h={cardHeight}>
          <text
            x={CARDS.x + 28}
            y={cardTop(index) + cardHeight / 2 - 6}
            fontSize="28"
            fontWeight="600"
            letterSpacing="-0.5"
            fill={INK}
          >
            {point.label}
          </text>
          <text x={CARDS.x + 28} y={cardTop(index) + cardHeight / 2 + 28} fontSize="23" fill={SOFT}>
            {point.text}
          </text>
        </Glass>
      ))}
      {block.points.map((point, index) => (
        <Wire
          key={point.label}
          from={[SCREEN.x + SCREEN.w, rowCentre(index)]}
          to={[CARDS.x, cardTop(index) + cardHeight / 2]}
        />
      ))}
    </LessonPictureFrame>
  );
}
