import { Glass, INK, SOFT, Wire } from '@/components/projects/cover-parts';
import type { LessonBlock } from '@/content/lessons';
import { LessonPictureFrame } from './LessonPictureFrame';
import { drawingIcons } from './drawing-icons';
import { PART, type Placed, layout, widthOf } from './drawing-layout';

type DrawingBlock = Extract<LessonBlock, { type: 'drawing' }>;

function Card({ placed }: { placed: Placed }) {
  const { node, x, y, w, h, pad, textX, labelSize, noteSize, headHeight, contentTop } = placed;
  const textTop = contentTop + placed.textTop;
  const ink = node.accent ? '#fff' : INK;
  const soft = node.accent ? 'rgb(255 255 255 / 82%)' : SOFT;
  const mark = node.accent ? '#fff' : 'currentColor';
  const left = x + pad;
  const right = x + w - pad;
  const Icon = node.icon ? drawingIcons[node.icon] : null;
  const badgeY = placed.stacked ? contentTop + 21 : contentTop + headHeight / 2;

  // Each part is drawn below the one before it. `next` is where the coming part starts.
  let next = contentTop + headHeight + PART.gap;
  const take = (height: number) => {
    const start = next;
    next += height + PART.gap;
    return start;
  };
  const valueTop = node.value ? take(PART.value.height) : 0;
  const rowsTop = node.rows ? take(node.rows.length * PART.row.height) : 0;
  const tagTop = node.tag ? take(PART.tag.height) : 0;

  return (
    <Glass x={x} y={y} w={w} h={h}>
      {node.accent ? (
        <rect x={x} y={y} width={w} height={h} rx={Math.min(20, h / 2)} fill="currentColor" />
      ) : null}

      {node.step || Icon ? (
        <g>
          <circle
            cx={left + 22}
            cy={badgeY}
            r="21"
            fill={mark}
            fillOpacity={node.accent ? 0.2 : 0.12}
          />
          {Icon ? (
            <Icon
              x={left + 11}
              y={badgeY - 11}
              size={22}
              color={mark}
              strokeWidth={2}
              aria-hidden="true"
            />
          ) : (
            <text
              x={left + 22}
              y={badgeY + 8}
              textAnchor="middle"
              fontSize="22"
              fontWeight="600"
              fill={mark}
            >
              {node.step}
            </text>
          )}
        </g>
      ) : null}

      <text
        x={textX}
        y={textTop + (node.note ? 24 : 15 + labelSize * 0.34)}
        fontSize={labelSize}
        fontWeight="600"
        letterSpacing="-0.4"
        fill={ink}
      >
        {node.label}
      </text>
      {node.note ? (
        <text x={textX} y={textTop + 54} fontSize={noteSize} fill={soft}>
          {node.note}
        </text>
      ) : null}

      {node.value ? (
        <text x={left} y={valueTop + 50} fill={mark}>
          <tspan fontSize={PART.value.size} fontWeight="700" letterSpacing="-2">
            {node.value}
          </tspan>
          {node.unit ? (
            <tspan dx="12" fontSize={PART.value.unit} fill={soft}>
              {node.unit}
            </tspan>
          ) : null}
        </text>
      ) : null}

      {node.rows?.map((row, index) => {
        const rowTop = rowsTop + index * PART.row.height;
        return (
          <g key={row.label}>
            <path
              d={`M${left} ${rowTop}H${right}`}
              stroke={ink}
              strokeOpacity={node.accent ? 0.25 : 0.1}
              strokeWidth="2"
            />
            <text x={left} y={rowTop + 27} fontSize={PART.row.size} fill={soft}>
              {row.label}
            </text>
            <text
              x={right}
              y={rowTop + 27}
              textAnchor="end"
              fontSize={PART.row.size}
              fontWeight="600"
              fill={ink}
            >
              {row.value}
            </text>
          </g>
        );
      })}

      {node.tag ? (
        <g>
          <rect
            x={left}
            y={tagTop}
            width={widthOf(node.tag, PART.tag.size) + PART.tag.pad * 2}
            height={PART.tag.height}
            rx={PART.tag.height / 2}
            fill={mark}
            fillOpacity={node.accent ? 0.2 : 0.12}
          />
          <text
            x={left + PART.tag.pad}
            y={tagTop + 24}
            fontSize={PART.tag.size}
            fontWeight="500"
            fill={mark}
          >
            {node.tag}
          </text>
        </g>
      ) : null}
    </Glass>
  );
}

/**
 * A fixed picture of cards on a grid, joined by wires: layers, a route, a tree or numbered
 * steps. A card holds a short label and one short line, and may add an icon, a big number, a
 * small table or a tag. Nothing in it reflows, so the picture reads the same on every screen.
 */
export function LessonDrawing({ block }: { block: DrawingBlock }) {
  const placed = layout(block);
  const find = (id: string) => placed.find((item) => item.node.id === id);

  return (
    <LessonPictureFrame
      title={block.title}
      about={block.about}
      caption={block.caption}
      tone={block.tone}
    >
      {placed.map((item) => (
        <Card key={item.node.id} placed={item} />
      ))}
      {block.wires.map((wire) => {
        const from = find(wire.from);
        const to = find(wire.to);
        if (!from || !to) return null;
        const key = `${wire.from}-${wire.to}`;
        // Cards that overlap across the page are joined top to bottom; others side to side.
        const stacked = from.x < to.x + to.w && to.x < from.x + from.w;
        if (stacked) {
          const down = to.y > from.y;
          const x = Math.min(Math.max(from.x + from.w / 2, to.x + 36), to.x + to.w - 36);
          const startX = Math.min(Math.max(x, from.x + 36), from.x + from.w - 36);
          return (
            <Wire
              key={key}
              down
              from={[startX, down ? from.y + from.h : from.y]}
              to={[x, down ? to.y : to.y + to.h]}
            />
          );
        }
        const right = to.x > from.x;
        return (
          <Wire
            key={key}
            from={[right ? from.x + from.w : from.x, from.y + from.h / 2]}
            to={[right ? to.x : to.x + to.w, to.y + to.h / 2]}
          />
        );
      })}
    </LessonPictureFrame>
  );
}
