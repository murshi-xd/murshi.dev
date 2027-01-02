import { ACCENT, Chip, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

const typing = [84, 96, 108];
const chunks = Array.from({ length: 16 }, (_, index) => index);
const retrieved = [1, 6, 11];
const steps = ['PDFs', 'Chunks', 'Embeddings', 'Pinecone', 'GPT-4o-mini'];

function Picture() {
  return (
    <>
      <Glass x={40} y={48} w={224} h={184}>
        <Title x={68} y={96}>
          React client
        </Title>
        <path
          d="M80 118h80a12 12 0 0 1 0 24h-88a4 4 0 0 1-4-4v-8a12 12 0 0 1 12-12z"
          fill={INK}
          opacity=".12"
        />
        <path
          d="M128 150h96a12 12 0 0 1 12 12v8a4 4 0 0 1-4 4h-104a12 12 0 0 1 0-24z"
          fill={ACCENT}
        />
        <path
          d="M80 182h32a12 12 0 0 1 0 24h-40a4 4 0 0 1-4-4v-8a12 12 0 0 1 12-12z"
          fill={INK}
          opacity=".12"
        />
        {typing.map((x) => (
          <circle key={x} cx={x} cy="194" r="3" fill={INK} opacity=".45" />
        ))}
      </Glass>

      <Chip label="Socket.IO" x={304} y={112} w={152} h={56} />

      <Glass x={496} y={80} w={232} h={120}>
        <Title x={524} y={132}>
          Express API
        </Title>
        <Note x={524} y={166}>
          Auth · Messages
        </Note>
      </Glass>

      <Chip label="MongoDB" x={768} y={112} w={152} h={56} />

      <Glass x={40} y={288} w={880} h={200}>
        <Title x={68} y={340}>
          MeddyGPT
        </Title>
        <Note x={68} y={372}>
          Retrieval service
        </Note>
        {chunks.map((chunk) => (
          <rect
            key={chunk}
            x={674 + (chunk % 8) * 28}
            y={322 + Math.floor(chunk / 8) * 28}
            width="22"
            height="22"
            rx="6"
            fill={retrieved.includes(chunk) ? ACCENT : INK}
            opacity={retrieved.includes(chunk) ? 1 : 0.12}
          />
        ))}
        <path d="M92 416h740" stroke={ACCENT} strokeOpacity=".35" strokeWidth="3" />
        {steps.map((step, index) => (
          <g key={step}>
            <circle
              cx={92 + index * 185}
              cy="416"
              r="6"
              fill={ACCENT}
              stroke="#fff"
              strokeWidth="3"
            />
            <text
              x={92 + index * 185}
              y="452"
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

      <Wire from={[264, 140]} to={[304, 140]} />
      <Wire from={[456, 140]} to={[496, 140]} />
      <Wire from={[728, 140]} to={[768, 140]} />
      <Wire from={[612, 200]} to={[612, 288]} down />
    </>
  );
}

export const fitTalk: CoverPicture = {
  tone: 'mint',
  about:
    'A React client and an Express API backed by MongoDB, linked live over Socket.IO, work with MeddyGPT, a separate retrieval service that takes PDFs through chunks, embeddings and Pinecone to GPT-4o-mini.',
  Picture,
};
