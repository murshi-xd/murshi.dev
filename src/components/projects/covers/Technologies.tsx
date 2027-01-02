import { Chip, Wire } from '../cover-parts';

const GAP = 40;
/** The widest a row of chips may be, leaving a margin on each side of the 960 drawing. */
const ROOM = 896;

/** A chip wide enough for its word. The estimate errs wide, so a label never reaches the edge. */
function chipWidth(label: string) {
  return Math.min(ROOM, Math.max(120, Math.ceil(label.length * 11.5) + 56));
}

/**
 * For a project without its own picture: its technologies, joined in a line. At most four
 * are drawn, and fewer when the words are long, so the row always fits.
 */
export function Technologies({ tags }: { tags: string[] }) {
  const chips: { label: string; x: number; w: number }[] = [];
  let used = 0;

  for (const label of tags.slice(0, 4)) {
    const w = chipWidth(label);
    const x = chips.length > 0 ? used + GAP : 0;
    if (x + w > ROOM && chips.length > 0) break;
    chips.push({ label, x, w });
    used = x + w;
  }

  const start = (960 - used) / 2;

  return (
    <>
      {chips.slice(1).map((chip, index) => (
        <Wire
          key={`${chip.label}-${index}`}
          from={[start + chips[index].x + chips[index].w, 270]}
          to={[start + chip.x, 270]}
        />
      ))}
      {chips.map((chip, index) => (
        <Chip
          key={`${chip.label}-${index}`}
          label={chip.label}
          x={start + chip.x}
          y={242}
          w={chip.w}
          h={56}
        />
      ))}
    </>
  );
}
