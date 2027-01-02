import { ACCENT, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

const bookings = Array.from({ length: 30 }, (_, index) => index);
const risky = [3, 8, 14, 17, 21, 28];
const ranked = [1, 0.84, 0.62, 0.4, 0.24];

function Picture() {
  return (
    <>
      <Glass x={40} y={112} w={264} h={316}>
        <Title x={68} y={164}>
          Bookings
        </Title>
        {bookings.map((item) => (
          <rect
            key={item}
            x={68 + (item % 5) * 42}
            y={194 + Math.floor(item / 5) * 36}
            width="32"
            height="24"
            rx="6"
            fill={risky.includes(item) ? ACCENT : INK}
            opacity={risky.includes(item) ? 1 : 0.12}
          />
        ))}
      </Glass>

      <Glass x={372} y={196} w={216} h={148}>
        <Title x={400} y={252}>
          Model
        </Title>
        <Note x={400} y={286}>
          Ranks by risk
        </Note>
      </Glass>

      <Glass x={656} y={112} w={264} h={316}>
        <Title x={684} y={164}>
          Contact first
        </Title>
        {ranked.map((share, index) => (
          <g key={share}>
            <rect
              x="684"
              y={200 + index * 42}
              width="208"
              height="20"
              rx="10"
              fill={INK}
              opacity=".1"
            />
            <rect
              x="684"
              y={200 + index * 42}
              width={208 * share}
              height="20"
              rx="10"
              fill={ACCENT}
              opacity={index < 2 ? 1 : 0.35}
            />
          </g>
        ))}
      </Glass>

      <Wire from={[304, 270]} to={[372, 270]} />
      <Wire from={[588, 270]} to={[656, 270]} />
    </>
  );
}

export const hotelBookings: CoverPicture = {
  tone: 'coral',
  about:
    'Hotel bookings go into a model that ranks them by risk, giving a list with the riskiest to contact first.',
  Picture,
};
