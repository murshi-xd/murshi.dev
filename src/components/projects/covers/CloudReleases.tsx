import { ACCENT, Chip, type CoverPicture, Glass, INK, Note, Title, Wire } from '../cover-parts';

const checks = Array.from({ length: 20 }, (_, index) => index);

function Picture() {
  return (
    <>
      <Glass x={40} y={136} w={200} h={200}>
        <Title x={68} y={188}>
          Code
        </Title>
        <Note x={68} y={220}>
          App and cloud
        </Note>
        <path
          d="M92 258l-18 18 18 18M130 258l18 18-18 18M116 250l-10 52"
          fill="none"
          stroke={ACCENT}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Glass>

      <Glass x={304} y={136} w={256} h={200}>
        <Title x={332} y={188}>
          Checks
        </Title>
        {checks.map((check) => (
          <circle
            key={check}
            cx={342 + (check % 5) * 42}
            cy={220 + Math.floor(check / 5) * 28}
            r="9"
            fill={ACCENT}
            opacity={check < 15 ? 1 : 0.35}
          />
        ))}
      </Glass>

      <Glass x={624} y={88} w={296} h={128}>
        <Title x={652} y={140}>
          New version
        </Title>
        <Note x={652} y={174}>
          Approved by a person
        </Note>
      </Glass>

      <Glass x={624} y={272} w={296} h={128}>
        <Title x={652} y={324}>
          Old version
        </Title>
        <Note x={652} y={358}>
          Ready to take over
        </Note>
      </Glass>

      <Wire from={[240, 236]} to={[304, 236]} />
      <Wire from={[560, 236]} to={[624, 152]} />
      <Wire from={[772, 216]} to={[772, 272]} down />
      <Chip label="Alarms watch every release" x={304} y={424} w={320} h={56} />
      <path
        d="M624 452C700 452 772 440 772 400"
        fill="none"
        stroke={INK}
        strokeOpacity=".35"
        strokeWidth="3"
        strokeDasharray="2 9"
        strokeLinecap="round"
      />
    </>
  );
}

export const cloudReleases: CoverPicture = {
  tone: 'coral',
  about:
    'Application and cloud code pass through a set of checks. A person approves the new version, the old version stays ready to take over, and alarms watch every release.',
  Picture,
};
