import { ACCENT, Chip, type CoverPicture, Glass, Note, Title, Wire } from '../cover-parts';

/**
 * The picture cut into cells, as HOG does. Each entry is the angle of the edge running through
 * that cell, or null where the cell is flat, so the strokes trace the hill and the sun.
 */
const edges = [
  [null, null, null, null, null, -45, 45, null],
  [null, -35, 0, 35, null, 45, -45, null],
  [-20, null, null, null, 25, 0, -5, -15],
];

/** Left edge of each layer bar. The last two are drawn solid; the arcs skip over the blocks. */
const layers = [288, 320, 352, 384, 416, 448, 480, 512, 544, 576];

function Picture() {
  return (
    <>
      <Glass x={64} y={64} w={240} h={168}>
        <Title x={88} y={112}>
          Images
        </Title>
        <rect x="88" y="132" width="192" height="72" rx="12" fill={ACCENT} opacity=".12" />
        <path
          d="M88 186C116 186 124 160 148 160S186 190 220 190S260 184 280 182V192a12 12 0 0 1-12 12H100a12 12 0 0 1-12-12Z"
          fill={ACCENT}
          opacity=".4"
        />
        <circle cx="228" cy="156" r="11" fill={ACCENT} />
      </Glass>

      <Glass x={376} y={64} w={240} h={168}>
        <Title x={400} y={112}>
          HOG features
        </Title>
        <rect x="400" y="132" width="192" height="72" rx="12" fill={ACCENT} opacity=".12" />
        {edges.map((row, rowIndex) =>
          row.map((angle, columnIndex) => {
            const cx = 419 + columnIndex * 22;
            const cy = 146 + rowIndex * 22;
            return angle === null ? (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill={ACCENT} opacity=".35" />
            ) : (
              <path
                key={`${cx}-${cy}`}
                d={`M${cx - 8} ${cy}h16`}
                transform={`rotate(${angle} ${cx} ${cy})`}
                stroke={ACCENT}
                strokeWidth="3"
                strokeLinecap="round"
              />
            );
          }),
        )}
      </Glass>

      <Chip label="ML classifiers" x={688} y={120} w={208} h={56} />

      <Glass x={64} y={304} w={552} h={168}>
        <Title x={88} y={366}>
          ResNet-18
        </Title>
        <Note x={88} y={400}>
          Fine-tuned
        </Note>
        <Note x={88} y={426}>
          Transfer learning
        </Note>
        <g fill="none" stroke={ACCENT} strokeWidth="3" strokeLinecap="round" opacity=".5">
          {layers.slice(1, -1).map((x) => (
            <path key={x} d={`M${x - 8} 356a16 10 0 0 1 32 0`} />
          ))}
        </g>
        {layers.map((x, index) => (
          <rect
            key={x}
            x={x}
            y="364"
            width="16"
            height="64"
            rx="6"
            fill={ACCENT}
            opacity={index < layers.length - 2 ? 0.18 : 1}
          />
        ))}
      </Glass>

      <Glass x={688} y={304} w={208} h={168}>
        <Title x={712} y={366}>
          Compare
        </Title>
        <Note x={712} y={400}>
          Classification
        </Note>
        <Note x={712} y={426}>
          performance
        </Note>
      </Glass>

      <Wire from={[304, 148]} to={[376, 148]} />
      <Wire from={[616, 148]} to={[688, 148]} />
      <Wire from={[792, 176]} to={[792, 304]} down />
      <Wire from={[184, 232]} to={[184, 304]} down />
      <Wire from={[616, 388]} to={[688, 388]} />
    </>
  );
}

export const transferLearning: CoverPicture = {
  tone: 'rose',
  about:
    'Images take two routes, one through HOG features into machine-learning classifiers and one through a fine-tuned ResNet-18, and the two are compared on classification performance.',
  Picture,
};
