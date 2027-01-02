import { ACCENT, Chip, type CoverPicture, Glass, INK, Title, Wire } from '../cover-parts';

const office = ['Orders', 'Stock', 'Suppliers', 'Expenses'];
const bottles = [0, 1, 2];

function Picture() {
  return (
    <>
      <Glass x={40} y={112} w={312} h={316}>
        <Title x={68} y={164}>
          Shop
        </Title>
        {bottles.map((item) => (
          <g key={item} transform={`translate(${72 + item * 88} 208)`}>
            <rect x="22" width="28" height="22" rx="5" fill={INK} opacity=".55" />
            <rect x="29" y="22" width="14" height="14" fill={INK} opacity=".3" />
            <rect
              y="36"
              width="72"
              height="96"
              rx="16"
              fill={ACCENT}
              opacity={item === 1 ? 1 : 0.28}
            />
            <rect x="14" y="74" width="44" height="26" rx="5" fill="#fff" opacity=".85" />
            <rect x="6" y="156" width="60" height="9" rx="4.5" fill={INK} opacity=".25" />
          </g>
        ))}
      </Glass>

      <Chip label="Checkout" x={408} y={242} w={160} h={56} />

      <Glass x={624} y={112} w={296} h={316}>
        <Title x={652} y={164}>
          Back office
        </Title>
        {office.map((label, index) => (
          <g key={label}>
            <circle cx="662" cy={214 + index * 52} r="8" fill={ACCENT} />
            <text x="686" y={221 + index * 52} fontSize="20" fill={INK}>
              {label}
            </text>
          </g>
        ))}
      </Glass>

      <Wire from={[352, 270]} to={[408, 270]} />
      <Wire from={[568, 270]} to={[624, 270]} />
    </>
  );
}

export const pearlAndOud: CoverPicture = {
  tone: 'violet',
  about:
    'Perfume bottles in an online shop lead to checkout, then to a back office for orders, stock, suppliers and expenses.',
  Picture,
};
