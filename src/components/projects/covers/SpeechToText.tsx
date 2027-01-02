import { ACCENT, Chip, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

const sound = [18, 46, 30, 84, 56, 112, 70, 40, 96, 62, 124, 78, 34, 58, 22];
const engines = ['Engine A', 'Engine B', 'Engine C'];
const details = ['Medicine', 'Amount', 'Date', 'Phone number'];

function Picture() {
  return (
    <>
      <Glass x={40} y={120} w={296} h={300}>
        <Title x={68} y={172}>
          Difficult audio
        </Title>
        <Note x={68} y={204}>
          Noise, accents, phone lines
        </Note>
        {sound.map((height, index) => (
          <rect
            key={index}
            x={72 + index * 16}
            y={312 - height / 2}
            width="8"
            height={height}
            rx="4"
            fill={index % 4 === 1 ? INK : ACCENT}
            opacity={index % 4 === 1 ? 0.25 : 1}
          />
        ))}
      </Glass>

      {engines.map((engine, index) => (
        <g key={engine}>
          <Wire from={[336, 270]} to={[408, 158 + index * 112]} />
          <Chip label={engine} x={408} y={130 + index * 112} w={152} h={56} />
          <Wire from={[560, 158 + index * 112]} to={[632, 270]} />
        </g>
      ))}

      <Glass x={632} y={120} w={288} h={300}>
        <Title x={660} y={172}>
          Details right?
        </Title>
        {details.map((detail, index) => (
          <g key={detail}>
            <circle cx="672" cy={222 + index * 48} r="12" fill={ACCENT} opacity=".16" />
            <path
              d={`M667 ${222 + index * 48}l4 4 7-8`}
              fill="none"
              stroke={ACCENT}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x="698" y={229 + index * 48} fontSize="20" fill={INK}>
              {detail}
            </text>
          </g>
        ))}
      </Glass>
    </>
  );
}

export const speechToText: CoverPicture = {
  tone: 'mint',
  about:
    'The same difficult audio, with noise, accents and phone lines, goes to three speech engines, and each is marked on whether the medicine, amount, date and phone number came back right.',
  Picture,
};
