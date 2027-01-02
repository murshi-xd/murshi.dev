import { ACCENT, Chip, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

const sources = ['Checkout', 'Purchasing', 'Suppliers'];
const stock = [0.9, 0.6, 0.28];
const days = [52, 78, 64, 104, 88, 128];

function Picture() {
  return (
    <>
      {sources.map((label, index) => (
        <Chip key={label} label={label} x={40} y={112 + index * 130} w={176} h={56} />
      ))}

      <Glass x={312} y={144} w={264} h={252}>
        <Title x={340} y={196}>
          Stock
        </Title>
        <Note x={340} y={228}>
          Each move recorded
        </Note>
        {stock.map((level, index) => (
          <g key={level}>
            <rect
              x="340"
              y={262 + index * 36}
              width="208"
              height="16"
              rx="8"
              fill={INK}
              opacity=".12"
            />
            <rect
              x="340"
              y={262 + index * 36}
              width={208 * level}
              height="16"
              rx="8"
              fill={ACCENT}
            />
          </g>
        ))}
      </Glass>

      <Glass x={672} y={120} w={248} h={300}>
        <Title x={700} y={172}>
          Reports
        </Title>
        {days.map((height, index) => (
          <rect
            key={height}
            x={700 + index * 33}
            y={384 - height}
            width="22"
            height={height}
            rx="6"
            fill={ACCENT}
            opacity={index === days.length - 1 ? 1 : 0.35}
          />
        ))}
      </Glass>

      <Wire from={[216, 140]} to={[312, 210]} />
      <Wire from={[216, 270]} to={[312, 270]} />
      <Wire from={[216, 400]} to={[312, 330]} />
      <Wire from={[576, 270]} to={[672, 270]} />
    </>
  );
}

export const mercantile: CoverPicture = {
  tone: 'amber',
  about:
    'Checkout, purchasing and suppliers all update one stock record, which feeds the shop’s reports.',
  Picture,
};
