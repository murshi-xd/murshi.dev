import { ACCENT, Chip, type CoverPicture, Glass, INK, Title, Wire } from '../cover-parts';

const classes = [0, 1, 2];

function Picture() {
  return (
    <>
      <Chip label="Find a class" x={64} y={150} w={200} h={56} />
      <Chip label="Packages" x={64} y={334} w={200} h={56} />

      <Glass x={356} y={48} w={248} h={444}>
        <Title x={384} y={108}>
          Classes
        </Title>
        {classes.map((item) => (
          <g key={item}>
            <rect
              x="380"
              y={136 + item * 84}
              width="200"
              height="68"
              rx="14"
              fill={item === 1 ? ACCENT : INK}
              opacity={item === 1 ? 0.16 : 0.07}
            />
            <circle
              cx="412"
              cy={170 + item * 84}
              r="16"
              fill={item === 1 ? ACCENT : INK}
              opacity={item === 1 ? 1 : 0.18}
            />
            <rect
              x="440"
              y={156 + item * 84}
              width="112"
              height="9"
              rx="4.5"
              fill={INK}
              opacity=".4"
            />
            <rect
              x="440"
              y={175 + item * 84}
              width="72"
              height="8"
              rx="4"
              fill={INK}
              opacity=".16"
            />
          </g>
        ))}
        <rect x="380" y="404" width="200" height="52" rx="26" fill={ACCENT} />
        <text x="480" y="437" textAnchor="middle" fontSize="20" fontWeight="600" fill="#fff">
          Book
        </text>
      </Glass>

      <Chip label="Calendar" x={696} y={150} w={200} h={56} />
      <Chip label="Updates" x={696} y={334} w={200} h={56} />

      <Wire from={[264, 178]} to={[356, 210]} />
      <Wire from={[264, 362]} to={[356, 330]} />
      <Wire from={[604, 210]} to={[696, 178]} />
      <Wire from={[604, 330]} to={[696, 362]} />
    </>
  );
}

export const sculptPilates: CoverPicture = {
  tone: 'rose',
  about:
    'A phone showing a studio’s classes and a book button, joined to finding a class, packages, the calendar and updates.',
  Picture,
};
