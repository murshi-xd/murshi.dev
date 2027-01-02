import type { LessonBlock } from '@/content/lessons';
import { PICTURE } from './LessonPictureFrame';

type DrawingBlock = Extract<LessonBlock, { type: 'drawing' }>;
type Node = DrawingBlock['nodes'][number];

const EDGE = 44;
/** The smallest text a drawing may use. Below this a phone cannot show it legibly. */
export const SMALLEST = { label: 22, note: 19 };
const LARGEST = { label: 28, note: 21 };
/** Fixed sizes of the richer parts of a card. */
export const PART = {
  /** Space taken by a step number or an icon before the label. */
  badge: 58,
  /** Height taken by an icon that sits above the label. */
  stack: 52,
  /** Space between the parts of one card. */
  gap: 14,
  value: { size: 60, unit: 20, height: 62 },
  row: { size: 21, height: 40 },
  tag: { size: 19, height: 34, pad: 14 },
};

/** Room a line of text takes at a given size: near enough to fit it inside a card. */
export const widthOf = (text: string, size: number) => text.length * size * 0.53;

export type Placed = {
  node: Node;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Space between the card's edge and what it holds. */
  pad: number;
  /** Where its label starts, past the step number or icon if it has one. */
  textX: number;
  /** The size its label and note would need to fit on one line each. */
  labelSize: number;
  noteSize: number;
  /** Whether its icon sits above the label, and how far that pushes the label down. */
  stacked: boolean;
  textTop: number;
  /** Height of the icon, label and note together. */
  headHeight: number;
  /** Height of everything the card holds, and where that starts so it sits centred. */
  contentHeight: number;
  contentTop: number;
};

/** Where each card of a drawing sits, and the text sizes that fit it. */
export function layout(block: DrawingBlock): Placed[] {
  const columns = Math.max(...block.nodes.map((node) => node.col + (node.span ?? 1) - 1));
  const rows = Math.max(...block.nodes.map((node) => node.row + (node.rowSpan ?? 1) - 1));
  const gapX = columns > 3 ? 48 : 56;
  const gapY = rows > 3 ? 24 : 40;
  const inner = { w: PICTURE.width - EDGE * 2, h: PICTURE.height - EDGE * 2 };
  const cardW = (inner.w - gapX * (columns - 1)) / columns;
  // A picture with one or two rows gets taller cards, so it does not sit in a thin band.
  const cardH = Math.min(rows > 2 ? 150 : 190, (inner.h - gapY * (rows - 1)) / rows);
  const top = (PICTURE.height - (cardH * rows + gapY * (rows - 1))) / 2;

  return block.nodes.map((node) => {
    const span = node.span ?? 1;
    const rowSpan = node.rowSpan ?? 1;
    const w = cardW * span + gapX * (span - 1);
    const h = cardH * rowSpan + gapY * (rowSpan - 1);
    const x = EDGE + (node.col - 1) * (cardW + gapX);
    const y = top + (node.row - 1) * (cardH + gapY);
    const pad = w < 220 ? 20 : 26;
    // On a narrow card the icon sits above the label, so the label keeps the full width.
    const stacked = Boolean(node.icon) && w < 300;
    const textX = x + pad + ((node.step || node.icon) && !stacked ? PART.badge : 0);
    const room = x + w - pad - textX;
    const size = (text: string, largest: number) =>
      Math.min(largest, Math.floor(room / (text.length * 0.53)));

    const textTop = stacked ? PART.stack : 0;
    const headHeight = textTop + (node.note ? 58 : 30);
    const parts = [
      headHeight,
      node.value ? PART.value.height : 0,
      node.rows ? node.rows.length * PART.row.height : 0,
      node.tag ? PART.tag.height : 0,
    ].filter(Boolean);
    const contentHeight =
      parts.reduce((sum, part) => sum + part, 0) + PART.gap * (parts.length - 1);

    return {
      node,
      x,
      y,
      w,
      h,
      pad,
      textX,
      labelSize: size(node.label, LARGEST.label),
      noteSize: node.note ? size(node.note, LARGEST.note) : LARGEST.note,
      stacked,
      textTop,
      headHeight,
      contentHeight,
      contentTop: y + (h - contentHeight) / 2,
    };
  });
}

/** What is wrong with a drawing, if anything: something too big for its card, or a loose wire. */
export function problems(block: DrawingBlock): string[] {
  const found: string[] = [];
  const ids = new Set(block.nodes.map((node) => node.id));
  for (const placed of layout(block)) {
    const { node, w, h, pad, contentHeight } = placed;
    const room = w - pad * 2;
    const tooLong = (text: string) => found.push(`“${text}” is too long for “${node.label}”`);

    if (placed.labelSize < SMALLEST.label) found.push(`“${node.label}” is too long`);
    if (node.note && placed.noteSize < SMALLEST.note) found.push(`“${node.note}” is too long`);
    if (node.step && node.icon) found.push(`“${node.label}” has both a step and an icon`);
    if (node.value) {
      const unit = node.unit ? 12 + widthOf(node.unit, PART.value.unit) : 0;
      if (widthOf(node.value, PART.value.size) + unit > room)
        tooLong(`${node.value} ${node.unit ?? ''}`.trim());
    }
    for (const row of node.rows ?? []) {
      if (widthOf(row.label, PART.row.size) + widthOf(row.value, PART.row.size) + 24 > room)
        tooLong(`${row.label} ${row.value}`);
    }
    if (node.tag && widthOf(node.tag, PART.tag.size) + PART.tag.pad * 2 > room) tooLong(node.tag);
    if (contentHeight > h - 24)
      found.push(`“${node.label}” holds more than fits: give it more rows with rowSpan`);
  }
  for (const wire of block.wires) {
    if (!ids.has(wire.from) || !ids.has(wire.to))
      found.push(`wire ${wire.from} to ${wire.to} joins a card that is not there`);
  }
  return found;
}
