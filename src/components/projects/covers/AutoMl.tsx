import { ACCENT, Chip, type CoverPicture, Glass, INK, SOFT, Title, Wire } from '../cover-parts';

const stages = ['Upload', 'Explore', 'Prepare', 'Train', 'Compare'];
const recorded = [
  { label: 'Parameters', width: 236 },
  { label: 'Metrics', width: 168 },
  { label: 'Status', width: 84 },
];

function Picture() {
  return (
    <>
      {stages.map((stage, index) => (
        <Chip key={stage} label={stage} x={46 + index * 180} y={84} w={148} h={58} />
      ))}

      <Glass x={250} y={236} w={460} h={236}>
        <Title x={280} y={286}>
          Experiment run
        </Title>
        {recorded.map((row, index) => (
          <g key={row.label}>
            <path d={`M280 ${308 + index * 50}h400`} stroke={INK} strokeOpacity=".1" />
            <text x="280" y={341 + index * 50} fontSize="19" fill={SOFT}>
              {row.label}
            </text>
            <rect
              x="420"
              y={326 + index * 50}
              width={row.width}
              height="16"
              rx="8"
              fill={index === 2 ? ACCENT : INK}
              opacity={index === 2 ? 0.8 : 0.12}
            />
          </g>
        ))}
      </Glass>

      <Chip label="ZenML" x={60} y={326} w={140} h={56} />
      <Chip label="MLflow" x={760} y={326} w={140} h={56} />

      {stages.slice(1).map((stage, index) => (
        <Wire key={stage} from={[194 + index * 180, 113]} to={[226 + index * 180, 113]} />
      ))}
      <Wire from={[660, 142]} to={[560, 236]} down />
      <Wire from={[200, 354]} to={[250, 354]} />
      <Wire from={[710, 354]} to={[760, 354]} />
    </>
  );
}

export const autoMl: CoverPicture = {
  tone: 'violet',
  about: 'A pipeline from upload to compare, with each training run recorded.',
  Picture,
};
