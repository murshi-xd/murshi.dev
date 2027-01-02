import { ACCENT, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

const languages = ['English', 'Urdu', 'Arabic', 'Polish', 'Romanian', 'Punjabi', 'Bengali'];
const passages = Array.from({ length: 24 }, (_, index) => index);
const found = [4, 9, 16];
const lines = [176, 140, 164, 112];

function Picture() {
  return (
    <>
      <Glass x={40} y={64} w={240} h={232}>
        <Title x={68} y={116}>
          Documents
        </Title>
        <Note x={68} y={148}>
          Approved sources
        </Note>
        {lines.map((width, index) => (
          <rect
            key={width}
            x="68"
            y={174 + index * 26}
            width={width}
            height="12"
            rx="6"
            fill={INK}
            opacity=".14"
          />
        ))}
      </Glass>

      <Glass x={352} y={64} w={256} h={232}>
        <Title x={380} y={116}>
          Search
        </Title>
        <Note x={380} y={148}>
          By meaning and word
        </Note>
        {passages.map((passage) => (
          <rect
            key={passage}
            x={380 + (passage % 6) * 34}
            y={170 + Math.floor(passage / 6) * 28}
            width="26"
            height="20"
            rx="6"
            fill={found.includes(passage) ? ACCENT : INK}
            opacity={found.includes(passage) ? 1 : 0.12}
          />
        ))}
      </Glass>

      <Glass x={680} y={64} w={240} h={232}>
        <Title x={708} y={116}>
          Answer
        </Title>
        <Note x={708} y={148}>
          With its source
        </Note>
        <path
          d="M724 178h152a16 16 0 0 1 16 16v40a16 16 0 0 1-16 16h-132l-24 18v-74a16 16 0 0 1 4-16z"
          fill={ACCENT}
        />
        <rect x="740" y="198" width="130" height="10" rx="5" fill="#fff" opacity=".9" />
        <rect x="740" y="220" width="86" height="10" rx="5" fill="#fff" opacity=".6" />
      </Glass>

      <Glass x={40} y={376} w={880} h={100}>
        {languages.map((language, index) => (
          <text
            key={language}
            x={104 + index * 125.4}
            y="433"
            textAnchor="middle"
            fontSize="20"
            fontWeight="500"
            fill={INK}
          >
            {language}
          </text>
        ))}
      </Glass>

      <Wire from={[280, 180]} to={[352, 180]} />
      <Wire from={[608, 180]} to={[680, 180]} />
      <Wire from={[480, 376]} to={[480, 296]} down />
    </>
  );
}

export const knowledgeSearch: CoverPicture = {
  tone: 'sky',
  about:
    'Questions in English, Urdu, Arabic, Polish, Romanian, Punjabi and Bengali go to one search over approved documents, by meaning and by word, which gives an answer with its source.',
  Picture,
};
