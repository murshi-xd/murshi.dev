import { ACCENT, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

const journey = ['Reach', 'Ask', 'Prepare', 'Decide', 'Supply', 'Follow up'];
const ready = ['Warning signs', 'Answers', 'Summary'];

function Picture() {
  return (
    <>
      <Glass x={40} y={80} w={240} h={208}>
        <Title x={68} y={130}>
          Patient
        </Title>
        <Note x={68} y={162}>
          In their own words
        </Note>
        <path
          d="M80 190h112a12 12 0 0 1 0 24h-120a4 4 0 0 1-4-4v-8a12 12 0 0 1 12-12z"
          fill={INK}
          opacity=".12"
        />
        <path
          d="M140 228h100a12 12 0 0 1 12 12v8a4 4 0 0 1-4 4h-108a12 12 0 0 1 0-24z"
          fill={ACCENT}
        />
      </Glass>

      <Glass x={344} y={80} w={260} h={208}>
        <Title x={372} y={130}>
          AI prepares
        </Title>
        {ready.map((item, index) => (
          <g key={item}>
            <circle cx="382" cy={170 + index * 38} r="10" fill={ACCENT} opacity=".16" />
            <path
              d={`M377 ${170 + index * 38}l4 4 7-8`}
              fill="none"
              stroke={ACCENT}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x="404" y={176 + index * 38} fontSize="19" fill={INK}>
              {item}
            </text>
          </g>
        ))}
      </Glass>

      <Glass x={668} y={80} w={252} h={208}>
        <Title x={696} y={130}>
          Clinician
        </Title>
        <Note x={696} y={162}>
          Decides and signs
        </Note>
        <path
          d="M700 232c16-34 28-34 26-8s14 18 24 0 18-10 20 2 20 6 34-4"
          fill="none"
          stroke={ACCENT}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M696 254h196" stroke={INK} strokeOpacity=".2" strokeWidth="2" />
      </Glass>

      <Glass x={40} y={352} w={880} h={112}>
        <path d="M108 392h744" stroke={ACCENT} strokeOpacity=".35" strokeWidth="3" />
        {journey.map((step, index) => (
          <g key={step}>
            <circle
              cx={108 + index * 148.8}
              cy="392"
              r={step === 'Decide' ? 11 : 6}
              fill={ACCENT}
              stroke="#fff"
              strokeWidth="3"
            />
            <text
              x={108 + index * 148.8}
              y="434"
              textAnchor="middle"
              fontSize="20"
              fontWeight={step === 'Decide' ? 700 : 500}
              fill={INK}
            >
              {step}
            </text>
          </g>
        ))}
      </Glass>

      <Wire from={[280, 184]} to={[344, 184]} />
      <Wire from={[604, 184]} to={[668, 184]} />
    </>
  );
}

export const sahaCare: CoverPicture = {
  tone: 'blue',
  about:
    'A patient explains in their own words, AI checks warning signs and prepares the case, and a clinician decides and signs. Below, the six steps of each case: reach, ask, prepare, decide, supply and follow up.',
  Picture,
};
