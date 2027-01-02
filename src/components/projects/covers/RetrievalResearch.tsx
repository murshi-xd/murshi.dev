import { ACCENT, Chip, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

/** Results around one search, as [x, y]. The nearest ones are joined to it. */
const near = [
  [136, 262],
  [232, 250],
  [246, 330],
  [148, 346],
];
const far = [
  [84, 236],
  [292, 234],
  [90, 306],
  [298, 300],
  [286, 376],
  [92, 380],
  [204, 388],
];
const signals = ['Nearby pattern', 'Match scores'];
const outcomes = ['Worked', 'Failed'];

function Picture() {
  return (
    <>
      <Glass x={40} y={112} w={304} h={316}>
        <Title x={68} y={164}>
          Search results
        </Title>
        <Note x={68} y={196}>
          Close in meaning
        </Note>
        {near.map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M190 300L${x} ${y}`} stroke={ACCENT} strokeWidth="3" />
        ))}
        {far.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill={INK} opacity=".16" />
        ))}
        {near.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="10" fill={ACCENT} />
        ))}
        <circle cx="190" cy="300" r="15" fill={INK} />
      </Glass>

      {signals.map((signal, index) => (
        <Chip key={signal} label={signal} x={408} y={166 + index * 144} w={184} h={64} />
      ))}

      <Glass x={656} y={112} w={264} h={316}>
        <Title x={684} y={164}>
          Which can tell?
        </Title>
        <Note x={684} y={196}>
          The same fair test
        </Note>
        {outcomes.map((outcome, index) => (
          <g key={outcome}>
            <rect
              x="684"
              y={228 + index * 84}
              width="208"
              height="64"
              rx="16"
              fill={index === 0 ? ACCENT : INK}
              opacity={index === 0 ? 0.14 : 0.08}
            />
            <path
              d={
                index === 0
                  ? 'M706 260l7 7 13-14'
                  : `M709 ${253 + index * 84}l14 14M723 ${253 + index * 84}l-14 14`
              }
              fill="none"
              stroke={index === 0 ? ACCENT : INK}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x="746" y={267 + index * 84} fontSize="20" fontWeight="600" fill={INK}>
              {outcome}
            </text>
          </g>
        ))}
      </Glass>

      {signals.map((signal, index) => (
        <g key={signal}>
          <Wire from={[344, 270]} to={[408, 198 + index * 144]} />
          <Wire from={[592, 198 + index * 144]} to={[656, 270]} />
        </g>
      ))}
    </>
  );
}

export const retrievalResearch: CoverPicture = {
  tone: 'blue',
  about:
    'The results around a search give two signals, the pattern of nearby results and the match scores, and the same fair test asks which can tell a search that worked from one that failed.',
  Picture,
};
