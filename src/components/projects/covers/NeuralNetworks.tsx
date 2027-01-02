import { ACCENT, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

const tiles = [
  '#7FA0FF',
  '#FFB5A0',
  '#8ED6C4',
  '#C6B5FF',
  '#FFD68A',
  '#9EC5FF',
  '#F5A8C8',
  '#A8E0A0',
  '#B4C2E8',
  '#FFC2A8',
  '#9AD1F0',
  '#D0B8F0',
];
const measures = ['Accuracy', 'Memory use', 'Power'];

function Picture() {
  return (
    <>
      <Glass x={56} y={150} w={232} h={240}>
        <Title x={82} y={198}>
          CIFAR-10
        </Title>
        {tiles.map((colour, index) => (
          <rect
            key={colour}
            x={82 + (index % 4) * 48}
            y={222 + Math.floor(index / 4) * 48}
            width="38"
            height="38"
            rx="9"
            fill={colour}
          />
        ))}
      </Glass>

      <Glass x={372} y={92} w={256} h={132}>
        <Title x={400} y={150}>
          CNN
        </Title>
        <Note x={400} y={194}>
          Convolutional network
        </Note>
        <rect x="538" y="114" width="16" height="48" rx="6" fill={ACCENT} />
        <rect x="562" y="120" width="16" height="36" rx="6" fill={ACCENT} opacity=".6" />
        <rect x="586" y="126" width="16" height="24" rx="6" fill={ACCENT} opacity=".32" />
      </Glass>

      <Glass x={372} y={316} w={256} h={132}>
        <Title x={400} y={374}>
          SNN
        </Title>
        <Note x={400} y={418}>
          Spiking network
        </Note>
        <path
          d="M524 384h14v-34v34h16v-34v34h24v-34v34h12"
          fill="none"
          stroke={ACCENT}
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </Glass>

      <Glass x={700} y={136} w={212} h={268}>
        {measures.map((measure, index) => (
          <g key={measure}>
            {index > 0 ? (
              <path d={`M724 ${174 + index * 68}h164`} stroke={INK} strokeOpacity=".1" />
            ) : null}
            <circle cx="730" cy={202 + index * 68} r="5" fill={ACCENT} />
            <text x="748" y={209 + index * 68} fontSize="20" fontWeight="500" fill={INK}>
              {measure}
            </text>
          </g>
        ))}
      </Glass>

      <Wire from={[288, 270]} to={[372, 158]} />
      <Wire from={[288, 270]} to={[372, 382]} />
      <Wire from={[628, 158]} to={[700, 240]} />
      <Wire from={[628, 382]} to={[700, 300]} />
    </>
  );
}

export const neuralNetworks: CoverPicture = {
  tone: 'blue',
  about:
    'CIFAR-10 images go to a CNN and an SNN, which are compared on accuracy, memory use and power.',
  Picture,
};
