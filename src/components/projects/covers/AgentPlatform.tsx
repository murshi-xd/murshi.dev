import { ACCENT, Chip, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

const agents = ['Read', 'Chat', 'Call', 'Write'];
const base = ['Checks', 'Own tools', 'Limits', 'Records'];
const life = ['Build', 'Test', 'Approve', 'Watch'];

function Picture() {
  return (
    <>
      {agents.map((agent, index) => (
        <g key={agent}>
          <Chip label={agent} x={48} y={64 + index * 72} w={144} h={48} />
          <Wire from={[192, 88 + index * 72]} to={[308, 196]} />
        </g>
      ))}

      <Glass x={308} y={64} w={296} h={264}>
        <Title x={340} y={116}>
          One shared base
        </Title>
        {base.map((item, index) => (
          <g key={item}>
            <circle cx="352" cy={160 + index * 42} r="11" fill={ACCENT} opacity=".16" />
            <path
              d={`M347 ${160 + index * 42}l4 4 7-8`}
              fill="none"
              stroke={ACCENT}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text x="376" y={167 + index * 42} fontSize="20" fill={INK}>
              {item}
            </text>
          </g>
        ))}
      </Glass>

      <Glass x={688} y={112} w={232} h={168}>
        <Title x={716} y={164}>
          Person
        </Title>
        <Note x={716} y={196}>
          Checks and decides
        </Note>
        <circle cx="740" cy="238" r="16" fill={ACCENT} />
        <path
          d="M732 238l6 6 11-12"
          fill="none"
          stroke="#fff"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Glass>

      <Glass x={48} y={384} w={872} h={96}>
        <path d="M150 418h668" stroke={ACCENT} strokeOpacity=".35" strokeWidth="3" />
        {life.map((step, index) => (
          <g key={step}>
            <circle
              cx={150 + index * 222.6}
              cy="418"
              r="7"
              fill={ACCENT}
              stroke="#fff"
              strokeWidth="3"
            />
            <text
              x={150 + index * 222.6}
              y="456"
              textAnchor="middle"
              fontSize="20"
              fontWeight="500"
              fill={INK}
            >
              {step}
            </text>
          </g>
        ))}
      </Glass>

      <Wire from={[604, 196]} to={[688, 196]} />
    </>
  );
}

export const agentPlatform: CoverPicture = {
  tone: 'violet',
  about:
    'Agents that read, chat, call and write all stand on one shared base of checks, tools, limits and records, and a person checks and decides. Below, the life of each agent: build, test, approve and watch.',
  Picture,
};
